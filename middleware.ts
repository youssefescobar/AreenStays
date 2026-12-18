import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, isLocale, type Locale } from "@/lib/i18n";

/**
 * Sends visitors without a locale in the URL to /ar or /en.
 * Order: saved choice (cookie) -> Saudi visitor (Vercel geo header) -> browser language -> Arabic (permanent).
 */
function pickLocale(req: NextRequest): Locale | null {
  const saved = req.cookies.get("locale")?.value;
  if (saved && isLocale(saved)) return saved;
  if (req.headers.get("x-vercel-ip-country") === "SA") return "ar";
  const lang = req.headers.get("accept-language") ?? "";
  if (/^\s*ar\b/i.test(lang)) return "ar";
  if (/^\s*en\b/i.test(lang)) return "en";
  return null;
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const first = pathname.split("/")[1];
  if (isLocale(first)) return NextResponse.next();

  // A visitor-specific choice is a temporary (307) redirect. With no signal at all, which is how
  // Googlebot arrives, send a permanent (308) one to Arabic so Google indexes /ar itself
  // instead of treating "/" as the canonical Arabic home page and breaking hreflang.
  const picked = pickLocale(req);
  const url = req.nextUrl.clone();
  url.pathname = `/${picked ?? defaultLocale}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url, picked ? 307 : 308);
}

export const config = {
  // Skip Next internals, API routes and any file with an extension (images, svg, icons, robots, sitemap)
  matcher: ["/((?!_next|api|.*\\..*).*)"],
};
