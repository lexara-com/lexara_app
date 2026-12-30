import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// Guard for lexara-com/lexara_app#27. The Lexara Privacy Policy
// (lexara.com/privacy) promises cookieless Cloudflare Web Analytics only and no
// personal data in URLs, so the site source must not bring back Google
// Analytics, Statsig, a cookie-consent banner, or an email address in a link.

const THIS_FILE = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(THIS_FILE), "../..");
const SRC = path.join(ROOT, "src");

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) return sourceFiles(full);
    return /\.(astro|ts|js|mjs)$/.test(name) && full !== THIS_FILE ? [full] : [];
  });
}

const files = sourceFiles(SRC).map((file) => ({
  file: path.relative(ROOT, file),
  text: readFileSync(file, "utf8"),
}));

function offenders(pattern: RegExp): string[] {
  return files.filter(({ text }) => pattern.test(text)).map(({ file }) => file);
}

describe("site source carries no tracking", () => {
  it("finds source files to check", () => {
    expect(files.length).toBeGreaterThan(10);
  });

  it.each([
    ["Google Analytics or Tag Manager", /googletagmanager|google-analytics|gtag\(/i],
    ["Statsig", /statsig/i],
    ["cookie-consent banner", /CookieBanner|cookieConsent/i],
    ["visitor-id cookie", /cookies\.set\(/],
  ])("has no %s", (_label, pattern) => {
    expect(offenders(pattern)).toEqual([]);
  });

  it("never puts an email address in a URL", () => {
    expect(offenders(/[?&]email=|searchParams\.(set|append)\(\s*['"]email['"]/)).toEqual([]);
  });

  it("does not depend on Statsig", () => {
    const pkg = JSON.parse(readFileSync(path.join(ROOT, "package.json"), "utf8"));
    const deps = { ...pkg.dependencies, ...pkg.devDependencies };
    expect(Object.keys(deps).filter((name) => /statsig/i.test(name))).toEqual([]);
  });
});
