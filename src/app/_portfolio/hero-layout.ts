/**
 * Geometry of the hero room (public/hero/scene.webp, 1536×1024). Every layer is placed in % of this frame,
 * so it scales with the scene. Boxes are [x0, y0, x1, y1] in scene pixels (from sd-local/export_web.py).
 */
export const SCENE = { w: 1536, h: 1024 } as const;

export type Box = readonly [number, number, number, number];

/** Left monitor glass: the page mirror. */
export const MIRROR: Box = [865, 300, 1090, 425];
/** Right monitor glass: the code editor (Lucas's head covers its lower left, see front.webp). */
export const CODE: Box = [1140, 300, 1364, 426];
/** The "</>" sign and its glow: neon-off.webp covers it for the rare flicker. */
export const NEON: Box = [856, 140, 1100, 300];
/** The bug Mia is hunting (bug.webp, 35×21). */
export const BUG: Box = [570, 912, 605, 933];

/** Phones and portrait tablets show this part of the scene as a band above the copy (bug and Mia to Callie). */
export const BAND: Box = [500, 120, 1536, 1024];

/** CSS position of a box inside the frame. */
export const boxStyle = ([x0, y0, x1, y1]: Box) => ({
  left: `${(x0 / SCENE.w) * 100}%`,
  top: `${(y0 / SCENE.h) * 100}%`,
  width: `${((x1 - x0) / SCENE.w) * 100}%`,
  height: `${((y1 - y0) / SCENE.h) * 100}%`,
});
