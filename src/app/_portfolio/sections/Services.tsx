import { Fragment } from "react";
import { ArrowRight } from "lucide-react";
import { PromptHeader } from "../PromptHeader";
import { LEDES, PROCESS, PROCESS_NEXT, PROJECTS, SERVICES, TOOLS } from "../content";

const titleOf = (slug: string) => PROJECTS.find((p) => p.slug === slug)?.title ?? slug;

export function Services() {
  return (
    <>
      <PromptHeader command="cat servicos.md" title="O que eu faço" />
      <p className="t-lede">{LEDES.servicos}</p>
      <ul className="t-offer">
        {SERVICES.map((s) => (
          <li key={s.title} className="t-offer__item">
            <h3 className="t-offer__title">{s.title}</h3>
            <p className="t-offer__text">{s.text}</p>
            <p className="t-offer__proof">
              visto em{" "}
              {s.proof.map((slug, i) => (
                <Fragment key={slug}>
                  {i > 0 && ", "}
                  <a href={`#projeto-${slug}`}>{titleOf(slug)}</a>
                </Fragment>
              ))}
            </p>
          </li>
        ))}
      </ul>
      <p className="t-tools">
        <span className="t-tools__key">ferramentas</span>
        {TOOLS.join(" · ")}
      </p>
    </>
  );
}

export function Process() {
  return (
    <>
      <PromptHeader command="cat processo.md" title="Como eu trabalho" />
      <ol className="t-steps">
        {PROCESS.map((step, i) => (
          <li key={step.title} className="t-step">
            <span className="t-step__n" aria-hidden="true">
              {String(i + 1).padStart(2, "0")}
            </span>
            <div>
              <h3 className="t-step__title">{step.title}</h3>
              <p className="t-step__text">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="t-next">
        <p>{PROCESS_NEXT.text}</p>
        <a href="#contatos" className="t-link t-link--primary">
          {PROCESS_NEXT.link}
          <ArrowRight size={15} aria-hidden="true" />
        </a>
      </div>
    </>
  );
}
