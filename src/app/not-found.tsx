import { Botao } from "@/components/ui/Botao";
import { PaginaSimples } from "@/components/ui/PaginaSimples";
import { CAPA } from "@/portfolio/conteudo";

export const metadata = { title: "Página não encontrada | Lucas Viana" };
export const viewport = { themeColor: CAPA.verso.fundo };

export default function NaoEncontrada() {
  return (
    <PaginaSimples titulo="Esta página não tem frente nem verso." texto="O endereço mudou ou nunca existiu.">
      <Botao href="/">Ver os projetos</Botao>
    </PaginaSimples>
  );
}
