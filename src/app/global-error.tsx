"use client";

import Erro from "./error";
import "./globals.css";

/** O mesmo aviso, para quando a moldura do site também quebra: aqui ele é a página inteira. */
export default function ErroGeral(props: { error: Error; unstable_retry: () => void }) {
  return (
    <html lang="pt-BR">
      <body>
        <title>Lucas Viana</title>
        <Erro {...props} />
      </body>
    </html>
  );
}
