import type { MetadataRoute } from "next";
import { locales } from "@/lib/i18n";
import { hotel } from "@/content/site";
import { getRooms } from "@/lib/rooms";
import { hreflangs } from "@/lib/seo";

const pages = ["", "/rooms", "/dining", "/offers", "/gallery", "/location", "/umrah", "/privacy"];

// Every page in both languages, each pointing at its translation
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const paths = [...pages, ...(await getRooms()).map((r) => `/rooms/${r.slug}`)];
  return paths.flatMap((path) =>
    locales.map((l) => ({
      url: `${hotel.domain}/${l}${path}`,
      changeFrequency: "weekly" as const,
      priority: path === "" ? 1 : 0.7,
      alternates: { languages: hreflangs(path) },
    })),
  );
}
