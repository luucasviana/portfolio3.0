import type { Metadata } from "next";
import { emJsonLd, LUCAS, SITE, SITE_DESCRIPTION, SITE_TITLE, SITE_URL, TITULO_BUSCA } from "@/lib/site";
import { enderecoDe, PERFIL, PROJETOS } from "@/portfolio/conteudo";
import { Portfolio } from "@/portfolio/Portfolio";

export const metadata: Metadata = {
  title: TITULO_BUSCA,
  alternates: { canonical: "/" },
  openGraph: { type: "website", locale: "pt_BR", url: "/", siteName: PERFIL.nome, title: SITE_TITLE, description: SITE_DESCRIPTION },
  twitter: { card: "summary_large_image", title: SITE_TITLE, description: SITE_DESCRIPTION },
};

/** O que o Google lê: de quem é o site e quais projetos Lucas fez, cada um com a sua página. Tudo sai de `conteudo.ts`. */
const dadosEstruturados = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebSite", ...SITE, url: SITE_URL, name: PERFIL.nome, inLanguage: "pt-BR", author: LUCAS },
    {
      "@type": "Person",
      ...LUCAS,
      name: PERFIL.nome,
      jobTitle: "Desenvolvedor",
      description: PERFIL.papel,
      url: SITE_URL,
      knowsAbout: ["UI", "UX", "Inteligência artificial"],
    },
    {
      "@type": "WebPage",
      "@id": `${SITE_URL}/#pagina`,
      url: SITE_URL,
      name: TITULO_BUSCA,
      description: SITE_DESCRIPTION,
      inLanguage: "pt-BR",
      isPartOf: SITE,
      author: LUCAS,
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: PROJETOS.length,
        itemListElement: PROJETOS.map((p, i) => ({
          "@type": "ListItem",
          position: i + 1,
          item: {
            "@type": "CreativeWork",
            "@id": `${SITE_URL}${enderecoDe(p)}#projeto`,
            name: p.nome,
            description: p.frase,
            creator: LUCAS,
            url: `${SITE_URL}${enderecoDe(p)}`,
            ...(p.link && { sameAs: p.link.href }),
          },
        })),
      },
    },
  ],
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: emJsonLd(dadosEstruturados) }} />
      <Portfolio />
    </>
  );
}
