import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { enderecoDe, PROJETOS } from "@/portfolio/conteudo";

/** A página inicial e a de cada projeto. Elas mudam quando o site é publicado: a data sai da compilação. */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return ["", ...PROJETOS.map(enderecoDe)].map((caminho) => ({ url: `${SITE_URL}${caminho}`, lastModified }));
}
