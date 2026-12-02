"use client";

import Image from "next/image";
import { useRef } from "react";
import { Maximize2, X } from "lucide-react";
import type { Project } from "./content";

interface ProjectShotProps {
  title: string;
  shot: Project["shot"];
  sizes: string;
}

/** A project window whose screenshot opens at full size in a native modal (Esc, the X or a click outside closes it). */
export function ProjectShot({ title, shot, sizes }: ProjectShotProps) {
  const viewer = useRef<HTMLDialogElement>(null);
  const close = () => viewer.current?.close();

  return (
    <figure className="t-shot">
      <figcaption className="t-shot__bar">
        <span className="t-shot__dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        {shot.bar}
      </figcaption>
      <button
        type="button"
        className="t-shot__zoom"
        aria-label={`Ampliar a tela do ${title}: ${shot.alt}`}
        onClick={() => viewer.current?.showModal()}
      >
        <Image src={shot.src} alt={shot.alt} width={1440} height={900} sizes={sizes} />
        <span className="t-shot__hint" aria-hidden="true">
          <Maximize2 size={13} />
          ampliar
        </span>
      </button>

      <dialog
        ref={viewer}
        className="t-viewer"
        aria-label={`Tela do ${title} em tamanho real`}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        <div className="t-shot__bar">
          <span className="t-shot__dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          {shot.bar}
          <button type="button" className="t-viewer__close" onClick={close} aria-label="Fechar">
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        {/* phones: the capture is wider than the screen and pans sideways inside this pane */}
        <div className="t-viewer__pane">
          <Image src={shot.src} alt={shot.alt} width={1440} height={900} sizes="(max-width: 768px) 900px, (max-width: 1471px) calc(100vw - 32px), 1440px" />
        </div>
      </dialog>
    </figure>
  );
}
