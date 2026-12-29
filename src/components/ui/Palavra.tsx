/** Palavra de link ou botão sem fundo. Quando o mouse chega, ela vira em tiras, como as lâminas da página. */
export function Palavra({ children }: { children: string }) {
  return (
    <span className="palavra" data-texto={children}>
      {children}
    </span>
  );
}
