import type { InputHTMLAttributes, TextareaHTMLAttributes } from "react";

type Comum = { id: string; rotulo: string };
type DeUmaLinha = Comum & { varias?: false } & Omit<InputHTMLAttributes<HTMLInputElement>, "id" | "className">;
type DeVarias = Comum & { varias: true } & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "id" | "className">;

/** Campo de texto com o rótulo sempre visível, de uma linha ou de `varias`. Um embaixo do outro, eles formam uma ficha só. */
export function Campo({ rotulo, varias, ...nativas }: DeUmaLinha | DeVarias) {
  return (
    <label className="campo" data-caixa data-calmo>
      <span>{rotulo}</span>
      {varias ? (
        <textarea rows={3} {...(nativas as TextareaHTMLAttributes<HTMLTextAreaElement>)} />
      ) : (
        <input {...(nativas as InputHTMLAttributes<HTMLInputElement>)} />
      )}
    </label>
  );
}

/** Campo que ninguém vê. Só robô preenche, e por isso ele se entrega. */
export function Isca({ name, disabled }: { name: string; disabled?: boolean }) {
  return <input className="so-leitor" name={name} disabled={disabled} tabIndex={-1} autoComplete="off" aria-hidden />;
}
