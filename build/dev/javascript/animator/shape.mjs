//# sourceMappingURL=shape.mjs.map
import { CustomType as $CustomType } from "./gleam.mjs";

export class Point extends $CustomType {
  constructor(x, y) {
    super();
    this.x = x;
    this.y = y;
  }
}
export const Point$Point = (x, y) => new Point(x, y);
export const Point$isPoint = (value) => value instanceof Point;
export const Point$Point$x = (value) => value.x;
export const Point$Point$0 = (value) => value.x;
export const Point$Point$y = (value) => value.y;
export const Point$Point$1 = (value) => value.y;

export class Line extends $CustomType {
  constructor(start, end) {
    super();
    this.start = start;
    this.end = end;
  }
}
export const Shape$Line = (start, end) => new Line(start, end);
export const Shape$isLine = (value) => value instanceof Line;
export const Shape$Line$start = (value) => value.start;
export const Shape$Line$0 = (value) => value.start;
export const Shape$Line$end = (value) => value.end;
export const Shape$Line$1 = (value) => value.end;

/**
 * Outline circle (or a filled-looking dot when radius is small and thick).
 */
export class Circle extends $CustomType {
  constructor(center, radius) {
    super();
    this.center = center;
    this.radius = radius;
  }
}
export const Shape$Circle = (center, radius) => new Circle(center, radius);
export const Shape$isCircle = (value) => value instanceof Circle;
export const Shape$Circle$center = (value) => value.center;
export const Shape$Circle$0 = (value) => value.center;
export const Shape$Circle$radius = (value) => value.radius;
export const Shape$Circle$1 = (value) => value.radius;

/**
 * Cubic Bézier curve from a to d, with control points b and c.
 */
export class Curve extends $CustomType {
  constructor(a, b, c, d) {
    super();
    this.a = a;
    this.b = b;
    this.c = c;
    this.d = d;
  }
}
export const Shape$Curve = (a, b, c, d) => new Curve(a, b, c, d);
export const Shape$isCurve = (value) => value instanceof Curve;
export const Shape$Curve$a = (value) => value.a;
export const Shape$Curve$0 = (value) => value.a;
export const Shape$Curve$b = (value) => value.b;
export const Shape$Curve$1 = (value) => value.b;
export const Shape$Curve$c = (value) => value.c;
export const Shape$Curve$2 = (value) => value.c;
export const Shape$Curve$d = (value) => value.d;
export const Shape$Curve$3 = (value) => value.d;

/**
 * Smooth closed silhouette through these points, in order.
 */
export class Outline extends $CustomType {
  constructor(points) {
    super();
    this.points = points;
  }
}
export const Shape$Outline = (points) => new Outline(points);
export const Shape$isOutline = (value) => value instanceof Outline;
export const Shape$Outline$points = (value) => value.points;
export const Shape$Outline$0 = (value) => value.points;

/**
 * Filled copy of a shape. `color` is a palette index.
 */
export class Fill extends $CustomType {
  constructor(shape, color) {
    super();
    this.shape = shape;
    this.color = color;
  }
}
export const Shape$Fill = (shape, color) => new Fill(shape, color);
export const Shape$isFill = (value) => value instanceof Fill;
export const Shape$Fill$shape = (value) => value.shape;
export const Shape$Fill$0 = (value) => value.shape;
export const Shape$Fill$color = (value) => value.color;
export const Shape$Fill$1 = (value) => value.color;

/**
 * Stroked copy of a shape. `color` is a palette index.
 */
export class Ink extends $CustomType {
  constructor(shape, color) {
    super();
    this.shape = shape;
    this.color = color;
  }
}
export const Shape$Ink = (shape, color) => new Ink(shape, color);
export const Shape$isInk = (value) => value instanceof Ink;
export const Shape$Ink$shape = (value) => value.shape;
export const Shape$Ink$0 = (value) => value.shape;
export const Shape$Ink$color = (value) => value.color;
export const Shape$Ink$1 = (value) => value.color;

export class Path extends $CustomType {
  constructor(shape, start, end, thickness) {
    super();
    this.shape = shape;
    this.start = start;
    this.end = end;
    this.thickness = thickness;
  }
}
export const Path$Path = (shape, start, end, thickness) =>
  new Path(shape, start, end, thickness);
export const Path$isPath = (value) => value instanceof Path;
export const Path$Path$shape = (value) => value.shape;
export const Path$Path$0 = (value) => value.shape;
export const Path$Path$start = (value) => value.start;
export const Path$Path$1 = (value) => value.start;
export const Path$Path$end = (value) => value.end;
export const Path$Path$2 = (value) => value.end;
export const Path$Path$thickness = (value) => value.thickness;
export const Path$Path$3 = (value) => value.thickness;
