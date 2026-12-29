import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { emJsonLd, LUCAS, SITE, SITE_URL } from "@/lib/site";
import { enderecoDe, PERFIL, type Projeto, PROJETOS } from "@/portfolio/conteudo";
import { PaginaProjeto } from "@/portfolio/PaginaProjeto";

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => PROJETOS.map(({ id }) => ({ id }));

async function projetoDe({ params }: Props) {
  const { id } = await params;
  return PROJETOS.find((p) => p.id === id) ?? notFound();
}

const tituloDe = (p: Projeto) => `${p.nome}: ${p.detalhe.assunto} | ${PERFIL.nome}`;
const imagemDe = (p: Projeto) => `/projetos/compartilhar/${p.id}.jpg`;

export async function generateMetadata(props: Props): Promise<Metadata> {
  const p = await projetoDe(props);
  const comum = { title: `${p.nome}: ${p.detalhe.assunto}`, description: p.detalhe.resumo, images: [{ url: imagemDe(p), width: 1200, height: 630, alt: p.imagem.descricao }] };
  return {
    title: tituloDe(p),
    description: p.detalhe.resumo,
    alternates: { canonical: enderecoDe(p) },
    openGraph: { type: "website", locale: "pt_BR", url: enderecoDe(p), siteName: PERFIL.nome, ...comum },
    twitter: { card: "summary_large_image", ...comum },
  };
}

export async function generateViewport(props: Props): Promise<Viewport> {
  return { themeColor: (await projetoDe(props)).frente.fundo, viewportFit: "cover" };
}

function dadosEstruturados(p: Projeto) {
  const url = `${SITE_URL}${enderecoDe(p)}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", ...SITE, url: SITE_URL, name: PERFIL.nome, inLanguage: "pt-BR", author: LUCAS },
      { "@type": "Person", ...LUCAS, name: PERFIL.nome, description: PERFIL.papel, url: SITE_URL },
      {
        "@type": "WebPage",
        "@id": `${url}#pagina`,
        url,
        name: tituloDe(p),
        description: p.detalhe.resumo,
        inLanguage: "pt-BR",
        isPartOf: SITE,
        author: LUCAS,
        primaryImageOfPage: { "@type": "ImageObject", url: `${SITE_URL}${imagemDe(p)}`, width: 1200, height: 630 },
        mainEntity: {
          "@type": "CreativeWork",
          "@id": `${url}#projeto`,
          name: p.nome,
          description: p.frase,
          url,
          image: `${SITE_URL}${imagemDe(p)}`,
          creator: LUCAS,
          ...(p.link && { sameAs: p.link.href }),
        },
        breadcrumb: {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: PERFIL.nome, item: SITE_URL },
            { "@type": "ListItem", position: 2, name: p.nome, item: url },
          ],
        },
      },
    ],
  };
}

export default async function Pagina(props: Props) {
  const p = await projetoDe(props);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: emJsonLd(dadosEstruturados(p)) }} />
      <PaginaProjeto projeto={p} />
    </>
  );
}
