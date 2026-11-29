// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
/**
 * The scale bench in three.js: an isometric toy bench where one block is one GPU-year. It
 * draws what lib/bench.ts computes and nothing else. Imported on demand by scenes/scale.ts,
 * so three.js loads only when the lesson comes near the viewport; nothing renders in a loop
 * (a frame is drawn on a step, a resize or during a short tween).
 *
 * Look: flat toy shading by face (top, right, left) with an ink outline drawn in the
 * fragment shader from the face uv, so a thousand blocks cost one draw call and the outline
 * stays the same width on screen at every zoom. No lights, no shadows.
 *
 * CSP note: three.js writes `canvas.style` only when it creates the canvas or when setSize
 * is asked to; we pass our own canvas and call setSize(w, h, false), so no style attribute
 * is ever written (style-src 'self').
 */
import * as T from "three";
import { Line2 } from "three/examples/jsm/lines/Line2.js";
import { LineGeometry } from "three/examples/jsm/lines/LineGeometry.js";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";
import {
  BLOCK, CAMERA_UP, stepBox, VIEW_DIR, benchBox, blocks, clusterBox, farSquare, fitView, pixels, union,
  type Box, type Cluster, type Step,
} from "../lib/bench";

export interface Palette { record: string; projection: string; pale: string; bench: string; ink: string; figure: string }

/** What a drawn frame tells the page: where world points land, in CSS pixels of the canvas. */
export interface Frame {
  project(x: number, y: number, z: number): [number, number];
  /** On-screen width, in CSS pixels, of the whole bench of clusters. */
  benchPx: number;
}

export interface Bench {
  show(step: Step, animate: boolean): void;
  onDraw(cb: (f: Frame) => void): void;
}

/** Longest tween, in milliseconds (the audit waits a little longer than this). */
export const TWEEN_MAX_MS = 2400;

const VERTEX = `
uniform vec3 uColor;
varying vec3 vN;
varying vec2 vUv;
varying vec3 vC;
void main() {
  vUv = uv;
  vN = normal;
  #ifdef USE_INSTANCING_COLOR
    vC = instanceColor;
  #else
    vC = uColor;
  #endif
  vec4 p = vec4(position, 1.0);
  #ifdef USE_INSTANCING
    p = instanceMatrix * p;
  #endif
  gl_Position = projectionMatrix * modelViewMatrix * p;
}`;

// Top face full colour, the face towards +x a step darker, the face towards +z darker still;
// the outline is the band of the face uv nearest its edge, about 1.5 CSS pixels wide, but
// never more than 0.055 of the face (uv): tiny far blocks keep their colour, not turn to ink.
const FRAGMENT = `
uniform vec3 uInk;
uniform float uLine;
varying vec3 vN;
varying vec2 vUv;
varying vec3 vC;
void main() {
  float shade = vN.y > 0.5 ? 1.0 : (abs(vN.x) > 0.5 ? 0.82 : 0.66);
  vec3 c = vC * shade;
  float e = min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y));
  float w = min(fwidth(e) * uLine, 0.055);
  float line = 1.0 - smoothstep(w, w * 1.8, e);
  gl_FragColor = vec4(mix(c, uInk, line), 1.0);
  #include <colorspace_fragment>
}`;

const ease = (t: number): number => 1 - (1 - t) ** 4; // exponential-feeling ease-out, no overshoot

export async function mountBench(canvas: HTMLCanvasElement, all: readonly Cluster[], palette: Palette): Promise<Bench | null> {
  // Test on a throwaway canvas, so three.js can create the real context with its own options.
  if (!canvas.ownerDocument.createElement("canvas").getContext("webgl2")) return null;
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setClearColor(0x000000, 0);
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
  camera.up.set(...CAMERA_UP);
  const ink = new T.Color(palette.ink);
  const material = (color?: string): T.ShaderMaterial => new T.ShaderMaterial({
    vertexShader: VERTEX, fragmentShader: FRAGMENT,
    uniforms: { uColor: { value: new T.Color(color ?? "#ffffff") }, uInk: { value: ink }, uLine: { value: 1.6 } },
  });

  // Blocks: every cluster in one instanced mesh, in bench order, so "the first n clusters"
  // is a prefix of the instances and showing a step only changes the count.
  const ends: number[] = [];
  const all_blocks = all.flatMap((c) => {
    const b = blocks(c).map((k) => ({ ...k, c }));
    ends.push((ends.at(-1) ?? 0) + b.length);
    return b;
  });
  const mesh = new T.InstancedMesh(new T.BoxGeometry(BLOCK.w, BLOCK.h, BLOCK.d), material(), all_blocks.length);
  const m4 = new T.Matrix4();
  const colors = { record: new T.Color(palette.record), projection: new T.Color(palette.projection), pale: new T.Color(palette.pale) };
  all_blocks.forEach((b, i) => {
    // A cut block keeps its left edge where a whole block's would be.
    m4.makeScale(b.width, 1, 1).setPosition(b.x - (BLOCK.w * (1 - b.width)) / 2, BLOCK.h / 2, b.z);
    mesh.setMatrixAt(i, m4);
    mesh.setColorAt(i, b.pale ? colors.pale : b.c.kind === "record" ? colors.record : colors.projection);
  });
  mesh.frustumCulled = false;
  scene.add(mesh);

  // The bench slab and a small figure for scale, standing in front of the first cluster.
  const bb = benchBox(all);
  const slab = new T.Mesh(new T.BoxGeometry(bb.x1 - bb.x0, 0.5, bb.z1 - bb.z0), material(palette.bench));
  slab.position.set((bb.x0 + bb.x1) / 2, -0.25, (bb.z0 + bb.z1) / 2);
  scene.add(slab);
  const first = clusterBox(all[0]!);
  const figure = new T.Group();
  const body = new T.Mesh(new T.BoxGeometry(0.42, 1.25, 0.32), material(palette.figure));
  body.position.y = 0.625;
  const headM = new T.Mesh(new T.BoxGeometry(0.42, 0.42, 0.42), material(palette.figure));
  headM.position.y = 1.25 + 0.26;
  figure.add(body, headM);
  figure.position.set(first.x0 - 0.2, 0, first.z1 + 0.4);
  scene.add(figure);

  // RSA-2048: the outline of the square a single layer of its blocks would cover (solid for
  // the low end of the range, dashed for the high end), drawn from the bench's back corner.
  const far = farSquare();
  const lines: LineMaterial[] = [];
  const farGroup = new T.Group();
  for (const [side, dashed] of [[far.sideMin, false], [far.sideMax, true]] as const) {
    const x0 = bb.x0;
    const z0 = bb.z0;
    const pts = [x0, 0, z0, x0 + side, 0, z0, x0 + side, 0, z0 + side, x0, 0, z0 + side, x0, 0, z0];
    const m = new LineMaterial({ color: ink, linewidth: 1.75, dashed, dashSize: side * 0.02, gapSize: side * 0.014 });
    lines.push(m);
    const line = new Line2(new LineGeometry().setPositions(pts), m);
    if (dashed) line.computeLineDistances();
    farGroup.add(line);
  }
  farGroup.visible = false;
  scene.add(farGroup);
  const farBox: Box = { x0: bb.x0, x1: bb.x0 + far.sideMax, z0: bb.z0, z1: bb.z0 + far.sideMax, y1: 0 };
  const allBox = union(all.map(clusterBox));

  const listeners: ((f: Frame) => void)[] = [];
  const cssSize = (): { w: number; h: number } => ({ w: Math.max(canvas.clientWidth, 1), h: Math.max(canvas.clientHeight, 1) });
  let step: Step | null = null;
  let view = { target: [0, 0, 0] as [number, number, number], half: 10 };
  let count = 0;
  let frame = 0;

  const boxFor = (s: Step): Box => (s.frame === "far" ? farBox : stepBox(all, { ...s, frame: s.frame }));
  const fit = (s: Step): typeof view => {
    const { w, h } = cssSize();
    return fitView(boxFor(s), w / h, s.frame === "far" ? 1.15 : 1.35);
  };

  const draw = (): void => {
    const { w, h } = cssSize();
    const aspect = w / h;
    const d = view.half * 8 + 50; // camera distance: far enough that nothing is clipped
    const [tx, ty, tz] = view.target;
    camera.position.set(tx + VIEW_DIR[0] * d, ty + VIEW_DIR[1] * d, tz + VIEW_DIR[2] * d);
    camera.lookAt(tx, ty, tz);
    camera.left = -view.half * aspect;
    camera.right = view.half * aspect;
    camera.top = view.half;
    camera.bottom = -view.half;
    camera.near = 0.1;
    camera.far = d * 2 + view.half * 4;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    mesh.count = count;
    // A bench narrower than one device pixel is not drawn at all (never enlarged, and no
    // antialiasing smudge): the page's ring marks where it is and the words say so.
    const benchPx = pixels(Math.hypot(allBox.x1 - allBox.x0, allBox.z1 - allBox.z0), view.half, h);
    const visible = benchPx * renderer.getPixelRatio() >= 1;
    mesh.visible = visible;
    slab.visible = visible;
    figure.visible = visible;
    renderer.render(scene, camera);
    const v = new T.Vector3();
    const f: Frame = {
      project: (x, y, z) => {
        v.set(x, y, z).project(camera);
        return [((v.x + 1) / 2) * w, ((1 - v.y) / 2) * h];
      },
      benchPx,
    };
    for (const cb of listeners) cb(f);
  };

  const resize = (): void => {
    const { w, h } = cssSize();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    for (const m of lines) m.resolution.set(w, h); // line width in CSS pixels
    if (step) view = fit(step);
    draw();
  };
  new ResizeObserver(resize).observe(canvas);

  return {
    onDraw(cb): void {
      listeners.push(cb);
    },
    show(next: Step, animate: boolean): void {
      step = next;
      cancelAnimationFrame(frame);
      farGroup.visible = next.frame === "far";
      const toCount = ends[next.shown - 1] ?? all_blocks.length;
      const from = { ...view, target: [...view.target] as [number, number, number] };
      const to = fit(next);
      const fromCount = count;
      if (!animate) {
        view = to;
        count = toCount;
        draw();
        return;
      }
      // Zoom on a log scale, so a factor of ten takes the same time at every size: the long
      // zoom out to RSA-2048 lasts longer, which is the point (capped so no step drags).
      const decades = Math.abs(Math.log10(to.half / from.half));
      const duration = Math.min(Math.max(650 + 260 * decades, 700), TWEEN_MAX_MS);
      const start = performance.now();
      const tick = (now: number): void => {
        const t = Math.min((now - start) / duration, 1);
        const e = ease(t);
        const half = Math.exp(Math.log(from.half) + (Math.log(to.half) - Math.log(from.half)) * e);
        const k = Math.abs(to.half - from.half) < 1e-9 ? e : (half - from.half) / (to.half - from.half);
        view = { half, target: [0, 1, 2].map((i) => from.target[i]! + (to.target[i]! - from.target[i]!) * k) as [number, number, number] };
        // New blocks land row by row while the camera steps back.
        count = toCount >= fromCount ? Math.round(fromCount + (toCount - fromCount) * Math.min(t * 1.25, 1)) : toCount;
        draw();
        if (t < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    },
  };
}
