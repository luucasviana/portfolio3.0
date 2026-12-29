import type { ReactNode } from "react";
import { IconeSeguir } from "./Icones";

/** Link curto que vive na linha de um texto e leva a outra página do site. `sobre` completa a frase para quem ouve a tela. */
export function Elo({ href, sobre, children }: { href: string; sobre?: string; children: ReactNode }) {
  return (
    <a href={href} className="elo" data-calmo>
      <span>{children}</span>
      {sobre && <span className="so-leitor"> {sobre}</span>}
      <IconeSeguir />
    </a>
  );
}
