"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { BUG, CODE, MIRROR, NEON, SCENE, boxStyle } from "./hero-layout";
import { createCodeScreen, type CodeScreen } from "./scene-code";
import { createMirror } from "./scene-mirror";
import { useReducedMotion } from "./useReducedMotion";

/** Phones and portrait tablets get the room as a band above the copy instead of the fixed background. */
const STACKED = "(max-width: 768px), (max-width: 1024px) and (orientation: portrait)";
/** How dark the room gets once the visitor has scrolled past the hero (section text sits over it). */
const DIM_MAX = 0.82;

/**
 * Lucas's room, fixed behind the whole page: the left monitor mirrors the page as the visitor scrolls, the right one
 * types the code of the section being read, Mia hunts a bug and the "</>" sign flickers now and then.
 */
export function HeroScene() {
  const { reduced } = useReducedMotion();
  const sceneRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const mirrorRef = useRef<HTMLCanvasElement>(null);
  const codeRef = useRef<HTMLCanvasElement>(null);
  const dimRef = useRef<HTMLImageElement>(null);
  const frontRef = useRef<HTMLImageElement>(null);
  const codeScreen = useRef<CodeScreen | null>(null);

  useEffect(() => {
    const scene = sceneRef.current;
    const frame = frameRef.current;
    const img = imgRef.current;
    const mirrorCanvas = mirrorRef.current;
    const codeCanvas = codeRef.current;
    const dimEl = dimRef.current;
    const front = frontRef.current;
    if (!scene || !frame || !img || !mirrorCanvas || !codeCanvas || !dimEl || !front) return;

    const mirror = createMirror(mirrorCanvas, { scene, frame, img, front, dimImg: dimEl, code: codeCanvas });
    const code = createCodeScreen(codeCanvas, [CODE[2] - CODE[0], CODE[3] - CODE[1]], mirror.requestDraw);
    codeScreen.current = code;
    const stacked = window.matchMedia(STACKED);

    const onScroll = () => {
      const vh = window.innerHeight;
      const p = Math.min(1, Math.max(0, (window.scrollY - 0.25 * vh) / (0.6 * vh)));
      const dim = stacked.matches ? 0 : DIM_MAX * p * p * (3 - 2 * p);
      dimEl.style.opacity = String(dim);
      mirror.setDim(dim);
      mirror.requestDraw();
    };
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType === "mouse") mirror.setPointer(e.clientX, e.clientY);
    };
    const onLeave = () => mirror.setPointer(null);
    const resize = () => {
      code.resize();
      mirror.resize();
      mirror.measure();
      onScroll();
    };

    let measureTimer = 0;
    const remeasure = () => {
      window.clearTimeout(measureTimer);
      measureTimer = window.setTimeout(mirror.measure, 200);
    };
    const main = document.querySelector(".content-area");
    const layout = new ResizeObserver(remeasure);
    if (main) layout.observe(main);
    const content = new MutationObserver(remeasure);
    if (main) content.observe(main, { childList: true, subtree: true, characterData: true });

    const sized = new ResizeObserver(resize);
    sized.observe(frame);
    for (const layer of [img, dimEl, front]) if (!layer.complete) layer.addEventListener("load", resize, { once: true });
    document.fonts.ready.then(resize);

    // the editor follows the section in the middle band of the viewport (same band as the dock)
    const sections = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && code.show(e.target.id)),
      { rootMargin: "-30% 0px -40% 0px" },
    );
    document.querySelectorAll(".content-section").forEach((s) => sections.observe(s));

    // nothing runs while the room is off screen (phone band scrolled away), the tab is hidden or the boot intro
    // still covers the page (html[data-boot], removed by the preboot script)
    let onScreen = true;
    const setActive = () => {
      const active = onScreen && !document.hidden && !document.documentElement.dataset.boot;
      code.setActive(active);
      mirror.setActive(active);
    };
    const boot = new MutationObserver(setActive);
    boot.observe(document.documentElement, { attributes: true, attributeFilter: ["data-boot"] });
    const seen = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      setActive();
    });
    seen.observe(scene);

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointer, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", setActive);
    stacked.addEventListener("change", onScroll);

    return () => {
      window.clearTimeout(measureTimer);
      layout.disconnect();
      content.disconnect();
      sized.disconnect();
      sections.disconnect();
      seen.disconnect();
      boot.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointer);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", setActive);
      stacked.removeEventListener("change", onScroll);
      for (const layer of [img, dimEl, front]) layer.removeEventListener("load", resize);
      code.destroy();
      mirror.destroy();
      codeScreen.current = null;
    };
  }, []);

  useEffect(() => codeScreen.current?.setReduced(reduced), [reduced]);

  return (
    <div
      className="t-scene"
      ref={sceneRef}
      role="img"
      aria-label="Ilustração em pixel art: Lucas de costas no computador, com dois monitores, à noite; a gata Mia caça um bug no chão e a Callie dorme sob a luminária"
    >
      <div className="t-scene__frame" ref={frameRef}>
        <Image
          ref={imgRef}
          className="t-scene__layer"
          src="/hero/scene.webp"
          alt=""
          width={SCENE.w}
          height={SCENE.h}
          unoptimized
          loading="eager"
          fetchPriority="high"
        />
        <Image className="t-scene__neon-off" style={boxStyle(NEON)} src="/hero/neon-off.webp" alt="" width={NEON[2] - NEON[0]} height={NEON[3] - NEON[1]} unoptimized loading="eager" />
        <div className="t-scene__bug" style={boxStyle(BUG)}>
          <Image src="/hero/bug.webp" alt="" width={BUG[2] - BUG[0]} height={BUG[3] - BUG[1]} unoptimized loading="eager" />
        </div>
        <canvas className="t-scene__screen" ref={mirrorRef} style={boxStyle(MIRROR)} aria-hidden="true" />
        <canvas className="t-scene__screen" ref={codeRef} style={boxStyle(CODE)} aria-hidden="true" />
        <Image ref={frontRef} className="t-scene__front" style={boxStyle(CODE)} src="/hero/front.webp" alt="" width={CODE[2] - CODE[0]} height={CODE[3] - CODE[1]} unoptimized loading="eager" />
        <Image ref={dimRef} className="t-scene__layer t-scene__dim" src="/hero/dim.webp" alt="" width={SCENE.w} height={SCENE.h} unoptimized loading="eager" />
      </div>
    </div>
  );
}
