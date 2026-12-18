import type { Metadata } from "next";
import { hotel } from "@/content/site";
import { locales, type Locale } from "./i18n";

/** hreflang map for a path; x-default is Arabic, where "/" redirects most visitors. Shared with the sitemap. */
export const hreflangs = (path: string) => ({
  ...Object.fromEntries(locales.map((l) => [l === "ar" ? "ar-SA" : "en", `${hotel.domain}/${l}${path}`])),
  "x-default": `${hotel.domain}/ar${path}`,
});

/** Per-page metadata with canonical + hreflang alternates for /ar and /en. */
export function pageMetadata(locale: Locale, path: string, title: string, description: string): Metadata {
  const url = `${hotel.domain}/${locale}${path}`;
  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: hreflangs(path),
    },
    openGraph: {
      title,
      description,
      url,
      siteName: hotel.name[locale],
      locale: locale === "ar" ? "ar_SA" : "en_US",
      type: "website",
      images: [{ url: "/og.png", width: 1200, height: 630 }],
    },
    twitter: { card: "summary_large_image", title, description, images: ["/og.png"] },
  };
}

/** schema.org Hotel data for Google */
export function hotelJsonLd(locale: Locale) {
  return {
    "@context": "https://schema.org",
    "@type": "Hotel",
    "@id": `${hotel.domain}/#hotel`,
    name: hotel.name[locale],
    alternateName: [hotel.name[locale === "ar" ? "en" : "ar"], ...hotel.altNames],
    url: `${hotel.domain}/${locale}`,
    logo: `${hotel.domain}/brand/areen-logo.svg`,
    image: `${hotel.domain}/og.png`,
    telephone: hotel.phone,
    email: hotel.emails[0],
    address: {
      "@type": "PostalAddress",
      streetAddress: hotel.address[locale],
      addressLocality: locale === "ar" ? "جدة" : "Jeddah",
      addressCountry: "SA",
    },
    geo: { "@type": "GeoCoordinates", latitude: hotel.geo.lat, longitude: hotel.geo.lng },
    checkinTime: hotel.checkIn,
    checkoutTime: hotel.checkOut,
    starRating: { "@type": "Rating", ratingValue: hotel.stars },
    amenityFeature: [{ "@type": "LocationFeatureSpecification", name: "Swimming pool", value: true }],
    priceRange: "SAR 450 – 1800",
    hasMap: hotel.mapsUrl,
    sameAs: hotel.listings.map((l) => l.url),
  };
}
