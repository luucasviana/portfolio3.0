import { PromptHeader } from "../PromptHeader";
import { TESTIMONIALS } from "../content";

/** Rendered only when there is at least one real quote in content.ts. */
export function Testimonials() {
  return (
    <>
      <PromptHeader command="cat depoimentos.txt" title="Depoimentos" />
      <ul className="t-quotes">
        {TESTIMONIALS.map((t) => (
          <li key={t.name}>
            <blockquote className="t-quote">
              <p>{t.quote}</p>
              <footer>
                {t.name} · {t.role}
              </footer>
            </blockquote>
          </li>
        ))}
      </ul>
    </>
  );
}
