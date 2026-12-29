import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";

type Comum = {
  /** `cheio` é a ação principal da tela; `contorno`, a secundária; `texto`, a que vive dentro de uma linha, como o menu e o endereço do contato. */
  variante?: "cheio" | "contorno" | "texto";
  icone?: ReactNode;
  children: ReactNode;
};
type ComoLink = Comum & { href: string; externo?: boolean } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "className">;
type ComoBotao = Comum & { href?: undefined } & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className">;

/** Botão ou link de ação. Ao passar o mouse, a cor fecha em tiras, como as lâminas da página. */
export function Botao(props: ComoLink | ComoBotao) {
  if (props.href !== undefined) {
    const { variante = "cheio", icone, children, externo, ...resto } = props;
    return (
      <a className={`botao botao-${variante}`} data-caixa data-calmo {...(externo && { target: "_blank", rel: "noreferrer" })} {...resto}>
        <span>{children}</span>
        {icone}
        {externo && <span className="so-leitor"> (abre em outra aba)</span>}
      </a>
    );
  }
  const { variante = "contorno", icone, children, type = "button", ...resto } = props;
  return (
    <button className={`botao botao-${variante}`} data-caixa data-calmo type={type} {...resto}>
      <span>{children}</span>
      {icone}
    </button>
  );
}
