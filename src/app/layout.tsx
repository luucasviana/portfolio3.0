import type { Metadata, Viewport } from "next";
import { Google_Sans_Code, Google_Sans_Flex } from "next/font/google";
import localFont from "next/font/local";
import { CAPA } from "@/portfolio/conteudo";
import { SITE_DESCRIPTION, SITE_TITLE, SITE_URL } from "@/lib/site";
import "./globals.css";

// Mesma família nos dois lados da página: a frente usa a Flex, o verso usa a Code.
const frente = Google_Sans_Flex({ subsets: ["latin"], axes: ["wdth"], variable: "--fonte-frente", display: "swap", adjustFontFallback: false });
const verso = Google_Sans_Code({ subsets: ["latin"], variable: "--fonte-verso", display: "swap", preload: false });
// A Flex só com o alfabeto e os pesos dos títulos: 32 KB, contra 118 da inteira. Eles enchem a tela e precisam chegar junto com ela.
// O mesmo arquivo vira duas famílias, cada uma presa numa largura: o canvas do Safari ignora `font-stretch` e copiaria as duas na normal.
const larga = localFont({
  src: "./fontes/titulos.woff2",
  variable: "--fonte-larga",
  weight: "640 680",
  display: "block",
  declarations: [{ prop: "font-stretch", value: "150%" }],
  adjustFontFallback: false,
});
const alta = localFont({
  src: "./fontes/titulos.woff2",
  variable: "--fonte-alta",
  weight: "640 680",
  display: "block",
  declarations: [{ prop: "font-stretch", value: "75%" }],
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  authors: [{ name: "Lucas Viana" }],
  creator: "Lucas Viana",
};

export const viewport: Viewport = { themeColor: CAPA.frente.fundo, viewportFit: "cover" };

/**
 * Escolhe o modo antes da primeira pintura. Com movimento reduzido, sem WebGL2 ou numa janela em que uma cena inteira não
 * cabe (zoom de 400%), a página é uma lista comum. Também vira lista se, em oito segundos, o código do palco não tiver
 * chegado. `Palco.tsx` pergunta de novo a `cabePalco` quando algo disso muda.
 */
const ESCOLHE_MODO = `try{var d=document.documentElement;window.cabePalco=function(){var l=innerWidth,a=innerHeight;return"WebGL2RenderingContext"in window&&!matchMedia("(prefers-reduced-motion: reduce)").matches&&a>=(l>a&&l>=560?280:440)};var ok=cabePalco();d.dataset.modo=ok?"palco":"lista";if(ok){history.scrollRestoration="manual";setTimeout(function(){var r=document.querySelector("[data-palco-raiz]");if(r&&!("ligado"in r.dataset))d.dataset.modo="lista"},8000)}}catch(e){}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" suppressHydrationWarning className={`${frente.variable} ${verso.variable} ${larga.variable} ${alta.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: ESCOLHE_MODO }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
