import { defineMiddleware } from 'astro:middleware';
import { italicizeProductNames } from './lib/brand-italics';
import { legalRedirectFor } from './lib/legal';

export const onRequest = defineMiddleware(async (context, next) => {
  // The privacy policy and terms live on lexara.com only (see lib/legal.ts).
  const legalDestination = legalRedirectFor(context.url.pathname);
  if (legalDestination) {
    return new Response(null, { status: 301, headers: { Location: legalDestination } });
  }

  // House style: "Lexara Engage" / "Lexara Access" always show the product name in
  // italics. Applied to visible page text only (see lib/brand-italics.ts).
  const response = await next();
  if (!response.headers.get('content-type')?.includes('text/html')) return response;
  const html = await response.text();
  const headers = new Headers(response.headers);
  headers.delete('content-length');
  return new Response(italicizeProductNames(html), { status: response.status, statusText: response.statusText, headers });
});
