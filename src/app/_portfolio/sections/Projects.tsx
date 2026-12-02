import { ArrowUpRight } from "lucide-react";
import { BrandIcon } from "../icons";
import { ProjectShot } from "../ProjectShot";
import { PromptHeader } from "../PromptHeader";
import { LEDES, PROJECTS } from "../content";

export function Projects() {
  return (
    <>
      <PromptHeader command="ls projetos/" title="Projetos" />
      <p className="t-lede">{LEDES.projetos}</p>
      <ol className="t-work">
        {PROJECTS.map((p) => (
          <li key={p.slug} id={`projeto-${p.slug}`} className={p.featured ? "t-work__item t-work__item--featured" : "t-work__item"}>
            <div className="t-work__text">
              <h3 className="t-work__title">{p.title}</h3>
              <p className="t-work__summary">{p.summary}</p>
              <ul className="t-work__points">
                {p.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
              <dl className="t-meta">
                <div>
                  <dt>tipo</dt>
                  <dd>{p.kind}</dd>
                </div>
                <div>
                  <dt>stack</dt>
                  <dd>{p.stack.join(" · ")}</dd>
                </div>
                {p.status && (
                  <div>
                    <dt>status</dt>
                    <dd>
                      <span className={p.status.live ? "t-dot t-dot--live" : "t-dot"} aria-hidden="true" />
                      {p.status.label}
                    </dd>
                  </div>
                )}
              </dl>
              {p.links.length > 0 && (
                <div className="t-work__links">
                  {p.links.map((l) => (
                    <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" className={l.kind === "site" ? "t-link t-link--primary" : "t-link"}>
                      {l.kind !== "site" && <BrandIcon brand={l.kind} size={15} />}
                      {l.label}
                      <ArrowUpRight size={15} aria-hidden="true" />
                    </a>
                  ))}
                </div>
              )}
            </div>
            <ProjectShot
              title={p.title}
              shot={p.shot}
              sizes={p.featured ? "(max-width: 1199px) 100vw, 680px" : "(max-width: 1199px) 100vw, 480px"}
            />
          </li>
        ))}
      </ol>
    </>
  );
}
