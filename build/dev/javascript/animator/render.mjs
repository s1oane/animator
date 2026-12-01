//# sourceMappingURL=render.mjs.map
import * as $int from "../gleam_stdlib/gleam/int.mjs";
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import {
  setDrawing as set_drawing,
  setSpeed as set_speed,
  resetClock as reset_clock,
  getClock as get_clock,
  getEndClock as get_end_clock,
  setClock as set_clock,
} from "./canvas.mjs";
import {
  Ok,
  Empty as $Empty,
  List$Empty$const as $List$Empty$const,
  prepend as listPrepend,
  CustomType as $CustomType,
  divideFloat,
} from "./gleam.mjs";
import { cos, sin } from "./math_ffi.mjs";
import * as $shape from "./shape.mjs";
import { Circle, Curve, Fill, Ink, Line, Outline, Point } from "./shape.mjs";

export {
  get_clock,
  get_end_clock,
  reset_clock,
  set_clock,
  set_drawing,
  set_speed,
};

export class RenderPath extends $CustomType {
  constructor(points, thickness, color, start, end, filled) {
    super();
    this.points = points;
    this.thickness = thickness;
    this.color = color;
    this.start = start;
    this.end = end;
    this.filled = filled;
  }
}
export const RenderPath$RenderPath = (points, thickness, color, start, end, filled) =>
  new RenderPath(points, thickness, color, start, end, filled);
export const RenderPath$isRenderPath = (value) => value instanceof RenderPath;
export const RenderPath$RenderPath$points = (value) => value.points;
export const RenderPath$RenderPath$0 = (value) => value.points;
export const RenderPath$RenderPath$thickness = (value) => value.thickness;
export const RenderPath$RenderPath$1 = (value) => value.thickness;
export const RenderPath$RenderPath$color = (value) => value.color;
export const RenderPath$RenderPath$2 = (value) => value.color;
export const RenderPath$RenderPath$start = (value) => value.start;
export const RenderPath$RenderPath$3 = (value) => value.start;
export const RenderPath$RenderPath$end = (value) => value.end;
export const RenderPath$RenderPath$4 = (value) => value.end;
export const RenderPath$RenderPath$filled = (value) => value.filled;
export const RenderPath$RenderPath$5 = (value) => value.filled;

function mix(a, b, t) {
  return new Point((a.x * t) + (b.x * (1.0 - t)), (a.y * t) + (b.y * (1.0 - t)));
}

function chaikin_loop(pts, first) {
  if (pts instanceof $Empty) {
    return $List$Empty$const;
  } else {
    let $ = pts.tail;
    if ($ instanceof $Empty) {
      if (first instanceof Ok) {
        let a = pts.head;
        let b = first[0];
        return listPrepend(
          mix(a, b, 0.75),
          listPrepend(mix(a, b, 0.25), $List$Empty$const),
        );
      } else {
        return $List$Empty$const;
      }
    } else {
      let a = pts.head;
      let b = $.head;
      let rest = $.tail;
      return listPrepend(
        mix(a, b, 0.75),
        listPrepend(mix(a, b, 0.25), chaikin_loop(listPrepend(b, rest), first)),
      );
    }
  }
}

function chaikin(pts) {
  if (pts instanceof $Empty) {
    return pts;
  } else {
    let $ = pts.tail;
    if ($ instanceof $Empty) {
      return pts;
    } else if ($.tail instanceof $Empty) {
      return pts;
    } else {
      return chaikin_loop(pts, $list.first(pts));
    }
  }
}

/**
 * Round a closed control polygon without the wild overshoot of a spline, so
 * ears, trunks, and legs stay where they were drawn.
 * 
 * @ignore
 */
function outline_points(pts) {
  return chaikin(chaikin(chaikin(pts)));
}

function bezier(a, b, c, d, t) {
  let u = 1.0 - t;
  let tt = t * t;
  let uu = u * u;
  let uuu = uu * u;
  let ttt = tt * t;
  return new Point(
    (((uuu * a.x) + (((3.0 * uu) * t) * b.x)) + (((3.0 * u) * tt) * c.x)) + (ttt * d.x),
    (((uuu * a.y) + (((3.0 * uu) * t) * b.y)) + (((3.0 * u) * tt) * c.y)) + (ttt * d.y),
  );
}

function sample(i, last, f) {
  let $ = i > last;
  if ($) {
    return $List$Empty$const;
  } else {
    return listPrepend(f(i), sample(i + 1, last, f));
  }
}

function curve_points(a, b, c, d, steps) {
  return sample(
    0,
    steps,
    (i) => {
      let t = divideFloat($int.to_float(i), $int.to_float(steps));
      return bezier(a, b, c, d, t);
    },
  );
}

function circle_points(center, radius, steps) {
  let cx = center.x;
  let cy = center.y;
  return sample(
    0,
    steps,
    (i) => {
      let t = ((divideFloat($int.to_float(i), $int.to_float(steps))) * 2.0) * 3.14159265;
      return new Point(cx + (radius * cos(t)), cy + (radius * sin(t)));
    },
  );
}

function shape_points(loop$shape) {
  while (true) {
    let shape = loop$shape;
    if (shape instanceof Line) {
      let a = shape.start;
      let b = shape.end;
      return listPrepend(a, listPrepend(b, $List$Empty$const));
    } else if (shape instanceof Circle) {
      let center = shape.center;
      let radius = shape.radius;
      return circle_points(center, radius, 28);
    } else if (shape instanceof Curve) {
      let a = shape.a;
      let b = shape.b;
      let c = shape.c;
      let d = shape.d;
      return curve_points(a, b, c, d, 20);
    } else if (shape instanceof Outline) {
      let pts = shape.points;
      return outline_points(pts);
    } else if (shape instanceof Fill) {
      let inner = shape.shape;
      loop$shape = inner;
    } else {
      let inner = shape.shape;
      loop$shape = inner;
    }
  }
}

/**
 * Shared pastel sticker palette. 0 is the dark outline ink.
 * 
 * @ignore
 */
function palette(n) {
  if (n === 0) {
    return "#2a2438";
  } else if (n === 1) {
    return "#fff4e4";
  } else if (n === 2) {
    return "#f6b7c6";
  } else if (n === 3) {
    return "#b6e2c8";
  } else if (n === 4) {
    return "#a8d4f4";
  } else if (n === 5) {
    return "#f7c59a";
  } else if (n === 6) {
    return "#d8c6f6";
  } else if (n === 7) {
    return "#e7c39a";
  } else if (n === 8) {
    return "#c9ccd8";
  } else if (n === 9) {
    return "#f6d56b";
  } else if (n === 10) {
    return "#e07a4c";
  } else if (n === 11) {
    return "#8d6244";
  } else if (n === 12) {
    return "#fffdf8";
  } else if (n === 13) {
    return "#7fbf86";
  } else if (n === 14) {
    return "#f29bb0";
  } else {
    return "#2a2438";
  }
}

function styled(shape, fallback) {
  if (shape instanceof Fill) {
    let inner = shape.shape;
    let n = shape.color;
    return [shape_points(inner), palette(n), true];
  } else if (shape instanceof Ink) {
    let inner = shape.shape;
    let n = shape.color;
    return [shape_points(inner), palette(n), false];
  } else {
    return [shape_points(shape), fallback, false];
  }
}

export function render_path(path, color) {
  let $ = styled(path.shape, color);
  let points = $[0];
  let paint = $[1];
  let filled = $[2];
  return new RenderPath(
    points,
    path.thickness,
    paint,
    path.start,
    path.end,
    filled,
  );
}
