"use client";

import { type ChangeEvent, type FormEvent, useEffect, useState, useSyncExternalStore } from "react";
import { Botao } from "@/components/ui/Botao";
import { Campo, Isca } from "@/components/ui/Campo";
import { Copiavel } from "@/components/ui/Copiavel";
import { IconeEnviar, IconeFeito, IconeSair, IconeVirar } from "@/components/ui/Icones";
import { CAPA, CONTATO } from "../conteudo";
import { enviaRecado } from "../enviaRecado";
import { falta, passa, type Recado } from "../recado";
import { Cena, recuo } from "./Cena";

/** Do que já foi escrito, o código mostra só as últimas palavras: cada campo fica numa linha e o código não sobe até a costura. */
function citado(texto: string, cabe = 22) {
  const linha = texto.replace(/\s+/g, " ");
  return `"${linha.length > cabe ? `…${linha.slice(-cabe).replace(/^\S*\s+(?=\S)/, "")}` : linha}"`;
}

const BOTAO = {
  escrevendo: { rotulo: "Enviar", icone: <IconeEnviar />, codigo: "" },
  enviando: { rotulo: "Enviando", icone: <IconeVirar />, codigo: "// a caminho" },
  enviada: { rotulo: "Enviada", icone: <IconeFeito />, codigo: "// entregue" },
  falhou: { rotulo: "Tentar de novo", icone: <IconeEnviar />, codigo: "// falhou" },
};

/** Quanto a pessoa espera, em milissegundos, antes de o site desistir e mostrar o endereço. */
const PACIENCIA = 20_000;
const nunca = () => () => {};

/** Uma carta que sai do próprio site. O verso mostra a mesma mensagem em código. */
export function Contato() {
  const [recado, setRecado] = useState<Recado>({ email: "", assunto: "", mensagem: "" });
  const [situacao, setSituacao] = useState<keyof typeof BOTAO>("escrevendo");
  /** O campo que barrou a última tentativa. Só ele é conferido de novo enquanto a pessoa escreve. */
  const [barrou, setBarrou] = useState<keyof Recado | null>(null);
  const erro = passa(recado) ?? (barrou && falta(recado, barrou));
  const comScript = useSyncExternalStore(nunca, () => true, () => false);

  // a letra da mensagem muda com a altura da tela, que o teclado do celular encolhe: sem isto, a primeira linha à vista ficaria cortada
  useEffect(() => {
    const mensagem = document.querySelector<HTMLTextAreaElement>("#mensagem")!;
    const acerta = new ResizeObserver(() => {
      const linha = parseFloat(getComputedStyle(mensagem).lineHeight);
      const noFim = mensagem.selectionEnd === mensagem.value.length;
      mensagem.scrollTop = noFim ? mensagem.scrollHeight : Math.round(mensagem.scrollTop / linha) * linha;
    });
    acerta.observe(mensagem);
    return () => acerta.disconnect();
  }, []);

  const campo = (nome: keyof Recado) => ({
    id: nome,
    name: nome,
    value: recado[nome],
    readOnly: situacao === "enviando",
    "aria-required": true,
    "aria-invalid": erro?.campo === nome,
    "aria-describedby": erro?.campo === nome ? "situacao" : undefined,
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setRecado({ ...recado, [nome]: e.target.value });
      setSituacao("escrevendo");
    },
  });

  async function envia(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (situacao === "enviando" || situacao === "enviada") return;
    const form = e.currentTarget;
    const erro = falta(recado);
    setBarrou(erro && erro.campo);
    if (erro) return form.querySelector<HTMLElement>(`#${erro.campo}`)!.focus();
    setSituacao("enviando");
    const desiste = new Promise<boolean>((responde) => setTimeout(responde, PACIENCIA, false));
    setSituacao((await Promise.race([enviaRecado(new FormData(form)), desiste]).catch(() => false)) ? "enviada" : "falhou");
  }

  const titulo = (
    <>
      <span style={recuo(0.109, 0.063)}>Fale</span> <span style={recuo(0.047, 0)}>comigo.</span>
    </>
  );
  const { rotulo, icone, codigo } = BOTAO[situacao];
  // o Windows não abre um endereço com mais de uns 2 mil caracteres: a mensagem comprida fica no campo, para copiar
  const carta = `mailto:${CONTATO.email}?subject=${encodeURIComponent(recado.assunto)}`;
  const corpo = `&body=${encodeURIComponent(recado.mensagem)}`;
  return (
    <Cena
      id="contato"
      nome="Contato"
      tipo="contato"
      frente={CAPA.frente}
      verso={CAPA.verso}
      ladoFrente={<h2 className="lema">{titulo}</h2>}
      ladoVerso={
        <>
          <p className="lema nome-verso" aria-hidden>
            {titulo}
          </p>
          <pre className="recado" aria-hidden translate="no">
            <span className="curto">
              enviar(<b>{citado(recado.mensagem, 13)}</b>);
            </span>
            <span className="minimo">enviar(recado);</span>
            <span className="inteiro">
              {"const recado = {\n  de: "}
              <b>{citado(recado.email)}</b>
              {",\n  assunto: "}
              <b>{citado(recado.assunto)}</b>
              {",\n  texto: "}
              <b>{citado(recado.mensagem)}</b>
              {",\n};\nenviar(recado);"}
            </span>
            <span>{codigo}</span>
          </pre>
        </>
      }
    >
      {/* sem JavaScript, o envio abre o programa de e-mail com os campos preenchidos */}
      <form className="conversa" action={`mailto:${CONTATO.email}`} method="post" encType="text/plain" noValidate onSubmit={envia} data-situacao={situacao}>
        <div className="ficha">
          <Campo rotulo="Seu e-mail" type="email" autoComplete="email" {...campo("email")} />
          <Campo rotulo="Assunto" autoComplete="off" {...campo("assunto")} />
          <Campo varias rotulo="Mensagem" placeholder="Conte o que você quer construir" {...campo("mensagem")} />
        </div>
        <Isca name="conferencia" disabled={!comScript} />
        <div className="envio">
          <Botao type="submit" variante="cheio" icone={icone} aria-busy={situacao === "enviando"} aria-disabled={situacao === "enviando" || situacao === "enviada"}>
            <span>{rotulo}</span>
          </Botao>
          <div className="situacao">
            <p id="situacao" role="status">
              {/* cada texto que muda fica sozinho num elemento: o tradutor do navegador troca os nós, e o React não os acharia mais */}
              <span>{erro?.aviso ?? { escrevendo: "", enviando: "", enviada: `Chegou. Respondo em ${recado.email.trim()}`, falhou: "Não deu para enviar daqui. Escreva para" }[situacao]}</span>
              {/* o link ao lado não entra no aviso lido em voz alta, e o botão que diz "Enviando" também não */}
              <span className="so-leitor">{erro ? "" : { escrevendo: "", enviando: "Enviando", enviada: "", falhou: CONTATO.email }[situacao]}</span>
            </p>
            {situacao === "falhou" && !erro ? (
              <Botao variante="texto" href={carta + (corpo.length < 1800 ? corpo : "")} icone={<IconeSair />}>
                {CONTATO.email}
              </Botao>
            ) : (
              situacao !== "enviada" && !erro && <Copiavel texto={CONTATO.email} />
            )}
          </div>
        </div>
      </form>
    </Cena>
  );
}
