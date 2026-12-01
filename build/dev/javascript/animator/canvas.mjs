// The canvas animation loop. The renderer is kept out of Lustre's virtual DOM:
// Gleam computes the full curve of every path once (whenever the code or
// `shape_slider` changes) and pushes it here via `setDrawing`. A single
// requestAnimationFrame loop owns the clock and, each frame, reveals a growing
// prefix of the precomputed points straight to the 2D context. So per frame
// there is no geometry work and no vdom diffing — just canvas strokes — which
// is what lets many paths animate at high frames per second. Pixel paths use
// the same clock and appear as a whole cell at their scheduled time.
//
// Values cross the Gleam/JS boundary directly — no JSON: a Gleam record arrives
// as an object with named fields, and a Gleam list is iterable.


let canvas = null;
let ctx = null;
let drawing = null;
let rate = 1; // a multiple of normal speed; negative plays the drawing backward
let clock = 0; // the drawing's time, in tenths of a second, in [0, endClock]
let lastTs = 0;
let running = false;
let framesWithoutCanvas = 0;
let revealStarts = null;
let revealCb = null;
let lastRevealCount = -1;

const TENTHS_PER_SECOND = 10;
// How many frames (about 10 seconds' worth) to wait for the canvas to appear
// before reporting that it hasn't.
const MAX_FRAMES_WITHOUT_CANVAS = 600;

// Replace the drawing being animated. `pathList` is the List(RenderPath) built
// by render.gleam; each path's points are packed into a flat Float64Array so
// the per-frame draw loop touches only contiguous numbers.
export function setDrawing(pathList, onFrame = null) {
  const paths = preparePaths(pathList);
  // Keep the current clock across drawing swaps: dragging the shape slider on an
  // already-finished drawing shows the new shape complete, rather than restarting.
  // `endClock` is the moment the last path finishes drawing, past which the frame
  // loop holds time still (see frame).
  drawing = { paths, endClock: drawingEndClock(paths), onFrame };
  if (!running) {
    running = true;
    lastTs = performance.now();
    requestAnimationFrame(frame);
  }
}

export function pixelPath(x, y, size, color, start = 0) {
  return { pixel: { x, y, size }, color, start, end: start };
}

function preparePaths(pathList) {
  return Array.from(pathList, (path) => {
    if (path.pixel) return path;
    const { points, thickness, color, start, end } = path;
    const flat = [];
    for (const point of points) flat.push(point.x, point.y);
    return { pts: new Float64Array(flat), thickness, color, start, end };
  });
}

export function drawStill(target, pathList) {
  render(target, target.getContext("2d"), preparePaths(pathList), Infinity);
}

export function stopDrawing() {
  drawing = null;
  framesWithoutCanvas = 0;
  canvas = null;
  ctx = null;
}

// The clock at which every path has fully drawn — the largest per-path finish
// time (u = 1). A path finishes at its `end` time, or right at `start` when it
// has no positive duration (end ≤ start, an instant path). An empty drawing
// has nothing to finish, so time runs on unbounded (Infinity).
function drawingEndClock(paths) {
  let end = Infinity;
  for (const p of paths) {
    const finish = Math.max(p.start, p.end);
    end = end === Infinity ? finish : Math.max(end, finish);
  }
  return end;
}

export function setSpeed(r) {
  rate = r;
}

// Jump the animation back to the start (empty canvas).
export function resetClock() {
  clock = 0;
}

// `starts` is the Gleam list of pixel start times. `onCount` is called with how
// many of those times the clock has reached, and again only when that count
// changes. Replaces any previous watcher.
export function watchReveal(starts, onCount) {
  revealStarts = [];
  for (const t of starts) revealStarts.push(t);
  revealStarts.sort((a, b) => a - b);
  revealCb = onCount;
  lastRevealCount = -1;
  emitReveal();
}

export function unwatchReveal() {
  revealStarts = null;
  revealCb = null;
  lastRevealCount = -1;
}

// Jump to the end of the current drawing so every path is on screen at once.
export function finishDrawing() {
  if (!drawing || drawing.endClock === Infinity) return;
  clock = drawing.endClock;
  lastRevealCount = -1;
  renderFrame();
}

function emitReveal() {
  if (!revealCb || !revealStarts) return;
  const limit = clock + 1e-4;
  let count = 0;
  while (count < revealStarts.length && revealStarts[count] <= limit) count++;
  if (count !== lastRevealCount) {
    lastRevealCount = count;
    revealCb(count);
  }
}

function frame(ts) {
  if (!drawing) {
    running = false;
    return;
  }
  // Cap dt so a backgrounded/paused tab can't jump the clock far ahead.
  const dt = Math.min((ts - lastTs) / 1000, 0.1);
  lastTs = ts;
  // The clock runs forward, each path drawing in over its window and then
  // staying; there is no loop back to an empty canvas. It is bounded at both
  // ends: reverse rewinds only as far as the start (0), and forward stops the
  // instant the last path has fully drawn (endClock), so time never runs on past
  // a finished drawing.
  clock += dt * rate * TENTHS_PER_SECOND;
  clock = clamp(clock, 0, drawing.endClock);
  renderFrame();
  requestAnimationFrame(frame);
}

// Match the backing store to the element's CSS size (× device pixel ratio) so
// the drawing stays crisp; only touched when the size actually changes.
function ensureSize(canvas) {
  const dpr = window.devicePixelRatio || 1;
  const w = Math.round(canvas.clientWidth * dpr);
  const h = Math.round(canvas.clientHeight * dpr);
  if (w > 0 && h > 0 && (canvas.width !== w || canvas.height !== h)) {
    canvas.width = w;
    canvas.height = h;
  }
}

// Find the page's canvas, which Lustre can add to the page after the first drawing
// arrives. Returns whether it is there.
function findCanvas() {
  const el = document.getElementById("animation-canvas");
  if (!el) {
    framesWithoutCanvas += 1;
    if (framesWithoutCanvas === MAX_FRAMES_WITHOUT_CANVAS) {
      console.error('The page has no <canvas id="animation-canvas"> element to draw on.');
    }
    return false;
  }
  if (el !== canvas) {
    canvas = el;
    ctx = canvas.getContext("2d");
  }
  return true;
}

function renderFrame() {
  if (!findCanvas()) return;
  const visible = render(canvas, ctx, drawing.paths, clock);
  drawing.onFrame?.(visible);
  emitReveal();
}

function render(canvas, ctx, paths, time) {
  ensureSize(canvas);
  const w = canvas.width;
  const h = canvas.height;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, w, h);
  // Draw functions work in a 0..1000 world centred on the origin: scale it to
  // fill the canvas and translate (0, 0) to the middle, so positive coordinates
  // run toward the bottom-right corner.
  const scaleX = w / 1000;
  const scaleY = h / 1000;
  ctx.setTransform(scaleX, 0, 0, scaleY, w / 2, h / 2);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  let visible = 0;
  for (const p of paths) {
    // `u` clamps to 0 both before a path starts and at the very instant it
    // does, so it can't tell "not yet" from "just begun". Gate on the start
    // time instead, so a just-begun path is shown at rest at u = 0
    // rather than staying hidden until the clock advances.
    if (time >= p.start) {
      visible += 1;
      if (p.pixel) {
        drawPixel(ctx, p, scaleX, scaleY);
      } else {
        drawUpToU(ctx, p, penU(p, time));
      }
    }
  }
  return visible;
}

// Snap both edges to the backing store so adjacent cells share an edge.
function drawPixel(ctx, { pixel: { x, y, size }, color }, scaleX, scaleY) {
  const left = Math.round((x + 500) * scaleX);
  const top = Math.round((y + 500) * scaleY);
  const right = Math.round((x + size + 500) * scaleX);
  const bottom = Math.round((y + size + 500) * scaleY);
  ctx.save();
  ctx.resetTransform();
  ctx.fillStyle = color;
  ctx.fillRect(left, top, right - left, bottom - top);
  ctx.restore();
}

// How much of a path is revealed now: its parameter u ∈ [0, 1], advancing
// linearly from its start time to its end time — 0 before it starts, 1 once
// done. A path with no positive duration (end ≤ start) appears complete the
// moment it starts.
function penU(p, time) {
  const duration = p.end - p.start;
  if (duration <= 0) return 1;
  const u = (time - p.start) / duration;
  return u < 0 ? 0 : u > 1 ? 1 : u;
}

function clamp(x, lo, hi) {
  return x < lo ? lo : x > hi ? hi : x;
}

// Stroke the first `u` fraction of a path's polyline, interpolating the final
// partial segment so the curve reveals smoothly rather than a vertex at a time.
function drawUpToU(ctx, p, u) {
  const pts = p.pts;
  const count = pts.length / 2;
  if (count < 2) return;
  const segs = count - 1;
  const f = u * segs;
  const k = Math.min(segs, Math.floor(f));
  ctx.beginPath();
  ctx.moveTo(pts[0], pts[1]);
  for (let i = 1; i <= k; i++) ctx.lineTo(pts[2 * i], pts[2 * i + 1]);
  const frac = f - k;
  if (k < segs && frac > 0) {
    const ax = pts[2 * k];
    const ay = pts[2 * k + 1];
    const bx = pts[2 * k + 2];
    const by = pts[2 * k + 3];
    ctx.lineTo(ax + (bx - ax) * frac, ay + (by - ay) * frac);
  }
  ctx.lineWidth = p.thickness;
  ctx.strokeStyle = p.color;
  ctx.stroke();
}

