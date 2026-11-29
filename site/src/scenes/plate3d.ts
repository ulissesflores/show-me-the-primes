// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
/**
 * WebGL drawing of the scale plate with three.js. This module (and three.js with it) is
 * imported on demand by scenes/scale.ts when the figure comes near the viewport. It draws
 * what lib/plate.ts computes: one dot per GPU-year, the same three marks as the SVG field
 * (filled reported, open projected, dashed range), and the outline of a disc too large to
 * draw. The camera only moves when the key size changes;
 * nothing renders in a loop. If WebGL is missing, the caller keeps the SVG field.
 *
 * CSP note: three.js writes `canvas.style` when it creates the canvas or when setSize is
 * asked to; we pass our own canvas and call setSize(w, h, false), so no style attribute
 * is ever written (style-src 'self').
 */
import * as T from "three";
import { Line2 } from "three/examples/jsm/lines/Line2.js";
import { LineGeometry } from "three/examples/jsm/lines/LineGeometry.js";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";
import { DOT, MEASURED, PROJECTED, dots, pixels, viewFor, type Cluster, type View } from "../lib/plate";

export interface Plate {
  /** Move to the view of `target`; `animate` false jumps (reduced motion). */
  show(target: Cluster, animate: boolean): void;
  /** Width in CSS pixels, at the current target view, of the disc `c`. */
  widthOf(c: Cluster): number;
}

const VERTEX = `
attribute float kind;
attribute float frac;
uniform float uSize;
varying float vKind;
varying float vFrac;
void main() {
  vKind = kind;
  vFrac = frac;
  gl_PointSize = uSize;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

// Marks by shape, not colour: a disc (MEASURED), a ring (PROJECTED), a ring cut into dashes
// (RANGE, any kind above PROJECTED); a fractional dot is cut on x.
const FRAGMENT = `
uniform vec3 uColor;
varying float vKind;
varying float vFrac;
void main() {
  vec2 p = gl_PointCoord * 2.0 - 1.0;
  float r = length(p);
  if (r > 1.0 || gl_PointCoord.x > vFrac) discard;
  if (vKind > ${MEASURED}.5) {
    if (r < 0.68) discard;
    if (vKind > ${PROJECTED}.5 && fract(atan(p.y, p.x) / 6.2831853 * 8.0) > 0.55) discard;
  }
  gl_FragColor = vec4(uColor, 1.0);
  #include <colorspace_fragment>
}`;

/** Width of the outline circles, in CSS pixels. */
const OUTLINE_PX = 1.5;

/** Longest zoom, in milliseconds (the audit waits a little longer than this). */
export const ZOOM_MAX_MS = 2200;

const ease = (t: number): number => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

export async function mountPlate(canvas: HTMLCanvasElement, all: readonly Cluster[], tokens: { stamp: string; ink: string }): Promise<Plate | null> {
  // Test on a throwaway canvas, so three.js can create the real context with its own options.
  if (!canvas.ownerDocument.createElement("canvas").getContext("webgl2")) return null;
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setClearColor(0x000000, 0);
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, -10, 10);
  const stamp = new T.Color(tokens.stamp);
  const ink = new T.Color(tokens.ink);

  const sizes: T.ShaderMaterial[] = [];
  // Outline circles are wide lines (WebGL lines are one device pixel, too faint on paper).
  const outlines: LineMaterial[] = [];
  // What each disc is drawn with, so the discs larger than the target can be hidden.
  const parts = new Map<Cluster, T.Object3D[]>(all.map((c) => [c, []]));
  for (const c of all) {
    if (c.outline) {
      // Too many dots to draw: the disc that would hold the low end, and the dashed one for the high end.
      for (const [r, dashed] of [[c.rMin, false], [c.rMax, true]] as const) {
        const pts: number[] = [];
        for (let i = 0; i <= 256; i += 1) pts.push(c.cx + r * Math.cos((i / 256) * 2 * Math.PI), c.cy + r * Math.sin((i / 256) * 2 * Math.PI), 0);
        const m = new LineMaterial({ color: stamp, linewidth: OUTLINE_PX, dashed, dashSize: r * 0.02, gapSize: r * 0.015 });
        outlines.push(m);
        const line = new Line2(new LineGeometry().setPositions(pts), m);
        if (dashed) line.computeLineDistances();
        parts.get(c)!.push(line);
        scene.add(line);
      }
      continue;
    }
    const d = dots(c);
    const g = new T.BufferGeometry();
    const pos = new Float32Array((d.xy.length / 2) * 3);
    for (let k = 0; k < d.xy.length / 2; k += 1) {
      pos[3 * k] = d.xy[2 * k]!;
      pos[3 * k + 1] = d.xy[2 * k + 1]!;
    }
    g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    g.setAttribute("kind", new T.Float32BufferAttribute(d.kind, 1));
    g.setAttribute("frac", new T.Float32BufferAttribute(d.frac, 1));
    const m = new T.ShaderMaterial({ vertexShader: VERTEX, fragmentShader: FRAGMENT, uniforms: { uSize: { value: 4 }, uColor: { value: stamp } }, transparent: true });
    sizes.push(m);
    const points = new T.Points(g, m);
    parts.get(c)!.push(points);
    scene.add(points);
  }

  // A ring of fixed screen size around the next smaller disc when it shrinks below a pixel:
  // the page says so in words, the ring only shows where it is. It is never enlarged.
  const markerGeo = new T.BufferGeometry().setFromPoints(Array.from({ length: 64 }, (_, i) => new T.Vector3(Math.cos((i / 64) * 2 * Math.PI), Math.sin((i / 64) * 2 * Math.PI), 0)));
  const marker = new T.LineLoop(markerGeo, new T.LineBasicMaterial({ color: ink }));
  marker.visible = false;
  scene.add(marker);

  let current: View | null = null;
  let target: Cluster = all[0]!;
  let frame = 0;

  const cssSize = (): { w: number; h: number } => ({ w: Math.max(canvas.clientWidth, 1), h: Math.max(canvas.clientHeight, 1) });

  const draw = (v: View): void => {
    const { w, h } = cssSize();
    const aspect = w / h;
    camera.left = v.x - v.half * aspect;
    camera.right = v.x + v.half * aspect;
    camera.top = v.y + v.half;
    camera.bottom = v.y - v.half;
    camera.updateProjectionMatrix();
    const devicePerWorld = (h * renderer.getPixelRatio()) / (2 * v.half);
    for (const m of sizes) m.uniforms["uSize"]!.value = DOT * devicePerWorld;
    // WebGL draws a point at least one device pixel wide: a disc narrower than that is not
    // drawn at all (never enlarged), and the ring marks where it is (the smaller ones lie inside it).
    const ratio = renderer.getPixelRatio();
    const tooSmall = (c: Cluster): boolean => !c.outline && pixels(c.rMax, v, h) * ratio < 1;
    for (const [c, objects] of parts) for (const o of objects) o.visible = c.cx <= target.cx && !tooSmall(c);
    const tiny = all.filter((c) => c.cx <= target.cx && tooSmall(c));
    const mark = tiny[tiny.length - 1];
    marker.visible = mark !== undefined;
    if (mark) {
      const r = (7 * 2 * v.half) / h; // 7 CSS pixels
      marker.position.set(mark.cx, mark.cy, 0);
      marker.scale.set(r, r, 1);
      // Where the ring is, in CSS pixels from the canvas corner (read by the audit).
      canvas.setAttribute("data-mark", `${Math.round(((mark.cx - camera.left) / (camera.right - camera.left)) * w)},${Math.round(((camera.top - mark.cy) / (camera.top - camera.bottom)) * h)}`);
    } else canvas.removeAttribute("data-mark");
    renderer.render(scene, camera);
  };

  const fit = (): View => viewFor(all, target, cssSize().w / cssSize().h);

  const resize = (): void => {
    const { w, h } = cssSize();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    for (const m of outlines) m.resolution.set(w, h); // line width in CSS pixels
    current = fit();
    draw(current);
  };
  new ResizeObserver(resize).observe(canvas);
  resize();

  return {
    show(next: Cluster, animate: boolean): void {
      target = next;
      cancelAnimationFrame(frame);
      const from = current ?? fit();
      const to = fit();
      if (!animate) {
        current = to;
        draw(to);
        return;
      }
      // Zoom on a log scale so a factor of ten takes the same time at every size: a long
      // zoom out lasts longer, which is the point (capped so no step drags).
      const decades = Math.abs(Math.log10(to.half / from.half));
      const duration = Math.min(Math.max(500 + 350 * decades, 600), ZOOM_MAX_MS);
      const start = performance.now();
      const step = (now: number): void => {
        const t = Math.min((now - start) / duration, 1);
        const e = ease(t);
        const half = Math.exp(Math.log(from.half) + (Math.log(to.half) - Math.log(from.half)) * e);
        // Pan in step with the zoom, or with time when the zoom does not change.
        const k = Math.abs(to.half - from.half) < 1e-9 ? e : (half - from.half) / (to.half - from.half);
        current = { x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k, half };
        draw(current);
        if (t < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    },
    widthOf(c: Cluster): number {
      return pixels(c.rMax, fit(), cssSize().h);
    },
  };
}
