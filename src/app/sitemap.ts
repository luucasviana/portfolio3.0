import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/** O site é uma página só, e ela muda quando é publicada: a data sai da compilação. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: SITE_URL, lastModified: new Date() }];
}
