import { describe, expect, it } from "vitest";
import { PRIVACY_URL, TERMS_URL, legalRedirectFor } from "./legal";

describe("legal links", () => {
  it("point at the single Lexara policy on lexara.com", () => {
    expect(PRIVACY_URL).toBe("https://lexara.com/privacy");
    expect(TERMS_URL).toBe("https://lexara.com/terms");
  });
});

describe("legalRedirectFor", () => {
  it.each([
    ["/privacy", "https://lexara.com/privacy"],
    ["/terms", "https://lexara.com/terms"],
    // lexara.com has no cookie policy page; its privacy policy covers cookies.
    ["/cookies", "https://lexara.com/privacy"],
    ["/privacy/", "https://lexara.com/privacy"],
    ["/Terms", "https://lexara.com/terms"],
  ])("sends %s to %s", (pathname, expected) => {
    expect(legalRedirectFor(pathname)).toBe(expected);
  });

  it.each(["/", "/pricing", "/privacy-request", "/terms/old", "/sbmi"])(
    "leaves %s alone",
    (pathname) => {
      expect(legalRedirectFor(pathname)).toBeNull();
    },
  );
});
