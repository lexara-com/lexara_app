// Lexara publishes one privacy policy and one set of terms, on lexara.com.
// lexara.app links straight to them and 301s its old /privacy, /terms and
// /cookies paths there (lexara-com/lexara_app#27). lexara.com has no separate
// cookie policy: its privacy policy covers cookies, so /cookies goes there.

export const PRIVACY_URL = 'https://lexara.com/privacy';
export const TERMS_URL = 'https://lexara.com/terms';

const LEGAL_REDIRECTS: Readonly<Record<string, string>> = {
  '/privacy': PRIVACY_URL,
  '/terms': TERMS_URL,
  '/cookies': PRIVACY_URL,
};

/**
 * Where an old lexara.app legal path now lives, or null if the path isn't one.
 * Matches with or without a trailing slash and in any letter case.
 */
export function legalRedirectFor(pathname: string): string | null {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  return LEGAL_REDIRECTS[path.toLowerCase()] ?? null;
}
