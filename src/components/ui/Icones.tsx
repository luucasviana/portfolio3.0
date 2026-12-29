const base = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "square", "aria-hidden": true, className: "icone" } as const;

/** Sai do site. */
export function IconeSair() {
  return (
    <svg {...base}>
      <path d="M7 17L17 7M8.5 7H17V15.5" />
    </svg>
  );
}

/** Manda a mensagem. */
export function IconeEnviar() {
  return (
    <svg {...base}>
      <path d="M4 12H19M12.5 5.5L19 12L12.5 18.5" />
    </svg>
  );
}

/** Copia o texto ao lado. */
export function IconeCopiar() {
  return (
    <svg {...base}>
      <path d="M9 9H19V19H9ZM15 5H5V15" />
    </svg>
  );
}

/** Deu certo. */
export function IconeFeito() {
  return (
    <svg {...base}>
      <path d="M5 12.5L10 17.5L19 7" />
    </svg>
  );
}

/** Vai para a próxima cena. */
export function IconeDescer() {
  return (
    <svg {...base}>
      <path d="M12 5V18M6 12.5L12 18.5L18 12.5" />
    </svg>
  );
}

/** As duas metades espelhadas no eixo: vira a tela para o outro lado. */
export function IconeVirar() {
  return (
    <svg {...base}>
      <path d="M12 3V21M8 7L3 17H8ZM16 7L21 17H16Z" />
    </svg>
  );
}

/** Leva a outra página do site. */
export function IconeSeguir() {
  return (
    <svg {...base}>
      <path d="M5 12H18M12 6L18 12L12 18" />
    </svg>
  );
}
