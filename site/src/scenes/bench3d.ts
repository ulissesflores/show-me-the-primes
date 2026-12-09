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
  BLOCK, CAMERA_UP, DOT_MIN_PX, FLOOR_SCALE, stepBox, VIEW_DIR, benchBox, blocks, clusterBox, diveViews, dotLevel, dotShown, farSquare, fitView,
  pixels, union, type Box, type Cluster, type Step,
} from "../lib/bench";

export interface Palette { record: string; projection: string; pale: string; bench: string; ink: string; outline: string; figure: string; card: string }

/** What a drawn frame tells the page: where world points land, in CSS pixels of the canvas. */
export interface Frame {
  project(x: number, y: number, z: number): [number, number];
  /** On-screen width, in CSS pixels, of the whole bench of clusters. */
  benchPx: number;
  /** Far frame only: the dot level drawn (one dot = 10^level GPU-years), else null. */
  level: number | null;
  /** Far frame only: the dive stop (0 = the whole square) and the last stop (the bench). */
  zoomAt: number;
  zoomMax: number;
  /** False while the camera is still moving. */
  settled: boolean;
}

export interface Bench {
  show(step: Step, animate: boolean): void;
  /** In the far frame, one power of ten closer (+1) or farther (-1). */
  zoom(delta: 1 | -1, animate: boolean): void;
  /** In the far frame, back to the bench and the slow pull-back out to the whole square again. */
  replay(animate: boolean): void;
  onDraw(cb: (f: Frame) => void): void;
}

/** Longest ordinary tween, in milliseconds (step changes and the zoom buttons). */
export const TWEEN_MAX_MS = 2400;
/**
 * The pull-back from the bench to the whole RSA-2048 square is slow on purpose: about one
 * second per power of ten of GPU-years (two per factor of ten in view size, since the dots
 * fill an area), so the dots visibly pass level by level and a trillion reads as a trillion.
 */
export const DIVE_MS_PER_LEVEL = 1000;
export const DIVE_MAX_MS = 14000;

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

// The RSA-2048 square as dots on the floor: one dot per cell of 10^level GPU-years, drawn
// at the cell's centre, a disc on the floor (an ellipse on screen, like the blocks' tops).
// Dots of the next finer level fade in as the camera closes in, so a power of ten never pops.
// Full coral inside the low end of the range, lighter up to the high end, nothing outside.
const DOT_VERTEX = `
attribute vec2 pq;
varying vec2 vP;
void main() {
  vP = pq;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const DOT_FRAGMENT = `
uniform float uLevel;
uniform float uPpw;
uniform float uMin;
uniform float uMax;
uniform vec3 uColor;
uniform vec3 uCard;
varying vec2 vP;
float disc(float level) {
  float cell = pow(10.0, level * 0.5);
  vec2 c = (floor(vP / cell) + 0.5) * cell;
  if (max(c.x, c.y) > uMax) return 0.0;
  float pitch = cell * uPpw;
  float r = max(0.3 * pitch, 0.75);
  return 1.0 - smoothstep(r - 0.6, r + 0.6, length(vP - c) * uPpw);
}
void main() {
  float l0 = max(ceil(uLevel - 1e-4), 0.0);
  float a = disc(l0);
  if (l0 > 0.0) a = max(a, disc(l0 - 1.0) * smoothstep(0.55, 1.0, l0 - uLevel));
  if (a < 0.01) discard;
  vec2 cell = vec2(pow(10.0, l0 * 0.5));
  vec2 c = (floor(vP / cell) + 0.5) * cell;
  vec3 col = max(c.x, c.y) <= uMin ? uColor : mix(uColor, uCard, 0.5);
  gl_FragColor = vec4(col, a);
  #include <colorspace_fragment>
}`;

const ease = (t: number): number => 1 - (1 - t) ** 4; // exponential-feeling ease-out, no overshoot
// The slow pull-back: gentle start and end, near-constant speed (in powers of ten) between.
const easeSlow = (t: number): number => 0.5 - 0.5 * Math.cos(Math.PI * t);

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
    // On the ground itself, not on a block: the page's text colour, since the blocks' ink is the ground's.
    const m = new LineMaterial({ color: new T.Color(palette.outline), linewidth: 1.75, dashed, dashSize: side * 0.02, gapSize: side * 0.014 });
    lines.push(m);
    const line = new Line2(new LineGeometry().setPositions(pts), m);
    if (dashed) line.computeLineDistances();
    farGroup.add(line);
  }
  // The dots: one quad over the high-end square, its corner at the bench's back corner; the
  // attribute carries floor coordinates from that corner (world units = blocks). Just under
  // the slab's top, so the bench covers the dots it stands on.
  const dotGeo = new T.BufferGeometry();
  const S = far.sideMax;
  dotGeo.setAttribute("position", new T.Float32BufferAttribute([bb.x0, -0.002, bb.z0, bb.x0 + S, -0.002, bb.z0, bb.x0 + S, -0.002, bb.z0 + S, bb.x0, -0.002, bb.z0 + S], 3));
  dotGeo.setAttribute("pq", new T.Float32BufferAttribute([0, 0, S, 0, S, S, 0, S], 2));
  dotGeo.setIndex([0, 2, 1, 0, 3, 2]);
  const dotMat = new T.ShaderMaterial({
    vertexShader: DOT_VERTEX, fragmentShader: DOT_FRAGMENT, transparent: true, depthWrite: false, side: T.DoubleSide,
    uniforms: {
      uLevel: { value: 0 }, uPpw: { value: 1 }, uMin: { value: far.sideMin }, uMax: { value: far.sideMax },
      uColor: { value: new T.Color(palette.projection) }, uCard: { value: new T.Color(palette.card) },
    },
  });
  const dots = new T.Mesh(dotGeo, dotMat);
  dots.frustumCulled = false;
  farGroup.add(dots);
  farGroup.visible = false;
  scene.add(farGroup);
  const farBox: Box = { x0: bb.x0, x1: bb.x0 + far.sideMax, z0: bb.z0, z1: bb.z0 + far.sideMax, y1: 0 };
  const allBox = union(all.map(clusterBox));

  const listeners: ((f: Frame) => void)[] = [];
  const cssSize = (): { w: number; h: number } => ({ w: Math.max(canvas.clientWidth, 1), h: Math.max(canvas.clientHeight, 1) });
  let step: Step | null = null;
  type View = { target: [number, number, number]; half: number };
  let view: View = { target: [0, 0, 0], half: 10 };
  let count = 0;
  let frame = 0;
  let moving = false;
  // The dive in the far frame: its stops (recomputed on resize) and where the camera is.
  let stops: View[] = [];
  let stop = 0;
  // Shift of the drawn level so every stop sits in the middle of its power of ten: one dot
  // size per stop, and the next finer dots fade in only while the camera moves between stops.
  let bias = 0;
  const ppwAt = (half: number): number => ((cssSize().h * renderer.getPixelRatio()) / (2 * half)) * FLOOR_SCALE;

  const boxFor = (s: Step): Box => (s.frame === "far" ? farBox : stepBox(all, { ...s, frame: s.frame }));
  const fit = (s: Step): typeof view => {
    const { w, h } = cssSize();
    return fitView(boxFor(s), w / h, s.frame === "far" ? 1.15 : 1.35);
  };

  const diveStops = (): View[] => {
    const { w, h } = cssSize();
    const farView = fitView(farBox, w / h, 1.15);
    const lf = dotLevel(ppwAt(farView.half));
    bias = dotShown(lf) - 0.5 - lf;
    return diveViews(farView, fitView(allBox, w / h, 1.35), h * renderer.getPixelRatio()) as View[];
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
    const isFar = step?.frame === "far";
    const ppw = ppwAt(view.half);
    const u = 2 * Math.log10(DOT_MIN_PX / ppw) + bias;
    dotMat.uniforms["uPpw"]!.value = ppw;
    dotMat.uniforms["uLevel"]!.value = u;
    renderer.render(scene, camera);
    const v = new T.Vector3();
    const f: Frame = {
      project: (x, y, z) => {
        v.set(x, y, z).project(camera);
        return [((v.x + 1) / 2) * w, ((1 - v.y) / 2) * h];
      },
      benchPx,
      level: isFar ? Math.max(0, Math.ceil(u - 1e-4)) : null,
      zoomAt: stop,
      zoomMax: Math.max(stops.length - 1, 0),
      settled: !moving,
    };
    for (const cb of listeners) cb(f);
  };

  const resize = (): void => {
    const { w, h } = cssSize();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    for (const m of lines) m.resolution.set(w, h); // line width in CSS pixels
    stops = diveStops();
    stop = Math.min(stop, stops.length - 1);
    if (step) view = step.frame === "far" ? stops[stop]! : fit(step);
    draw();
  };
  new ResizeObserver(resize).observe(canvas);

  const goTo = (to: View, toCount: number, animate: boolean, slow = false): void => {
    cancelAnimationFrame(frame);
    const from = { ...view, target: [...view.target] as [number, number, number] };
    const fromCount = count;
    if (!animate) {
      moving = false;
      view = to;
      count = toCount;
      draw();
      return;
    }
    // Zoom on a log scale, so a factor of ten takes the same time at every size: the long
    // zoom out to RSA-2048 lasts longer, which is the point (capped so no step drags).
    const decades = Math.abs(Math.log10(to.half / from.half));
    const duration = slow
      ? Math.min(Math.max(2 * decades * DIVE_MS_PER_LEVEL, 700), DIVE_MAX_MS)
      : Math.min(Math.max(650 + 260 * decades, 700), TWEEN_MAX_MS);
    const start = performance.now();
    moving = true;
    const tick = (now: number): void => {
      const t = Math.min((now - start) / duration, 1);
      const e = slow ? easeSlow(t) : ease(t);
      const half = Math.exp(Math.log(from.half) + (Math.log(to.half) - Math.log(from.half)) * e);
      const k = Math.abs(to.half - from.half) < 1e-9 ? e : (half - from.half) / (to.half - from.half);
      view = { half, target: [0, 1, 2].map((i) => from.target[i]! + (to.target[i]! - from.target[i]!) * k) as [number, number, number] };
      // New blocks land row by row while the camera steps back.
      count = toCount >= fromCount ? Math.round(fromCount + (toCount - fromCount) * Math.min(t * 1.25, 1)) : toCount;
      moving = t < 1;
      draw();
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  };

  return {
    onDraw(cb): void {
      listeners.push(cb);
    },
    show(next: Step, animate: boolean): void {
      // Arriving at the far frame from the bench is the slow pull-back; inside it, ordinary tweens.
      const slow = next.frame === "far" && step?.frame !== "far";
      step = next;
      farGroup.visible = next.frame === "far";
      stop = 0;
      if (next.frame === "far") stops = diveStops();
      goTo(next.frame === "far" ? stops[0]! : fit(next), ends[next.shown - 1] ?? all_blocks.length, animate, slow);
    },
    replay(animate): void {
      if (step?.frame !== "far" || stops.length === 0) return;
      cancelAnimationFrame(frame);
      view = stops.at(-1)!; // the bench
      stop = 0;
      goTo(stops[0]!, count, animate, true);
    },
    zoom(delta, animate): void {
      if (step?.frame !== "far") return;
      const to = Math.min(Math.max(stop + delta, 0), stops.length - 1);
      if (to === stop) return;
      stop = to;
      goTo(stops[stop]!, count, animate);
    },
  };
}
