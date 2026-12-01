//# sourceMappingURL=pixels.mjs.map
import * as $float from "../gleam_stdlib/gleam/float.mjs";
import * as $int from "../gleam_stdlib/gleam/int.mjs";
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import * as $string from "../gleam_stdlib/gleam/string.mjs";
import {
  Ok,
  Error,
  List$Empty$const as $List$Empty$const,
  CustomType as $CustomType,
  makeError,
  divideFloat,
} from "./gleam.mjs";
import * as $render from "./render.mjs";
import * as $shape from "./shape.mjs";
import { Line, Path, Point } from "./shape.mjs";

const FILEPATH = "src/pixels.gleam";

export class Pixel extends $CustomType {
  constructor(col, row, color) {
    super();
    this.col = col;
    this.row = row;
    this.color = color;
  }
}
export const Pixel$Pixel = (col, row, color) => new Pixel(col, row, color);
export const Pixel$isPixel = (value) => value instanceof Pixel;
export const Pixel$Pixel$col = (value) => value.col;
export const Pixel$Pixel$0 = (value) => value.col;
export const Pixel$Pixel$row = (value) => value.row;
export const Pixel$Pixel$1 = (value) => value.row;
export const Pixel$Pixel$color = (value) => value.color;
export const Pixel$Pixel$2 = (value) => value.color;

const band = 4.0;

/**
 * How long a full reveal takes, in the animator's clock units (tenths of a second).
 */
export const reveal_duration = 200.0;

const max_span = 740.0;

function color_of(palette, ch) {
  let $ = $list.key_find(palette, ch);
  if ($ instanceof Ok) {
    let color = $[0];
    return color;
  } else {
    throw makeError(
      "panic",
      FILEPATH,
      "pixels",
      98,
      "color_of",
      (("Unknown pixel '" + ch) + "'"),
      {}
    )
  }
}

function row_pixels(row, r, palette) {
  let _pipe = row;
  let _pipe$1 = $string.to_graphemes(_pipe);
  let _pipe$2 = $list.index_map(
    _pipe$1,
    (ch, c) => {
      if (ch === ".") {
        return new Error(undefined);
      } else if (ch === " ") {
        return new Error(undefined);
      } else {
        return new Ok(new Pixel(c, r, color_of(palette, ch)));
      }
    },
  );
  return $list.filter_map(_pipe$2, (pixel) => { return pixel; });
}

/**
 * Read a grid. `palette` maps a one-character name to a CSS color. "." and
 * spaces are empty. Any other character must be in the palette.
 */
export function from_rows(rows, palette) {
  let height = $list.length(rows);
  let width = $list.fold(
    rows,
    0,
    (widest, row) => { return $int.max(widest, $string.length(row)); },
  );
  let _block;
  let _pipe = rows;
  let _pipe$1 = $list.index_map(
    _pipe,
    (row, r) => { return row_pixels(row, r, palette); },
  );
  _block = $list.flatten(_pipe$1);
  let pixels = _block;
  return [pixels, width, height];
}

/**
 * Fill one cell with horizontal strokes. Round line-caps would turn a single
 * stroke into a circle, so several thin bands tile a square instead.
 * 
 * @ignore
 */
function square(pixel, cols, rows, cx, cy, cell, start) {
  let width = cell * $int.to_float(cols);
  let height = cell * $int.to_float(rows);
  let left = (cx - (width / 2.0)) + ($int.to_float(pixel.col) * cell);
  let top = (cy - (height / 2.0)) + ($int.to_float(pixel.row) * cell);
  let bands = $int.max($float.truncate(divideFloat(cell, band)), 1);
  let bleed = 0.7;
  let _pipe = $int.range(0, bands, $List$Empty$const, $list.prepend);
  let _pipe$1 = $list.reverse(_pipe);
  return $list.map(
    _pipe$1,
    (i) => {
      let y = (top + (band * $int.to_float(i))) + (band / 2.0);
      let x1 = (left + (band / 2.0)) - bleed;
      let x2 = ((left + cell) - (band / 2.0)) + bleed;
      let thick = band + (bleed * 2.0);
      let path = new Path(
        new Line(new Point(x1, y), new Point(x2, y)),
        start,
        start,
        thick,
      );
      return $render.render_path(path, pixel.color);
    },
  );
}

function start_time(index, count) {
  let $ = count <= 1;
  if ($) {
    return 0.0;
  } else {
    return divideFloat(
      ($int.to_float(index) * reveal_duration),
      $int.to_float(count - 1)
    );
  }
}

/**
 * Largest multiple of `band` that keeps the grid inside the canvas.
 * 
 * @ignore
 */
function fit_cell(cols, rows) {
  let span = $int.max($int.max(cols, rows), 1);
  let raw = divideFloat(max_span, $int.to_float(span));
  let bands = $int.max($float.truncate($float.floor(divideFloat(raw, band))), 3);
  return $int.to_float(bands) * band;
}

/**
 * Shuffle the nonempty pixels and schedule them at even intervals across
 * `reveal_duration`, centred on the canvas. The float list is one start time
 * per pixel, in the same order the paths were built.
 */
export function animate(pixels, cols, rows) {
  let cell = fit_cell(cols, rows);
  let count = $list.length(pixels);
  let _block;
  let _pipe = pixels;
  let _pipe$1 = $list.shuffle(_pipe);
  _block = $list.index_map(
    _pipe$1,
    (pixel, index) => { return [pixel, start_time(index, count)]; },
  );
  let placed = _block;
  let starts = $list.map(placed, (pair) => { return pair[1]; });
  let paths = $list.flat_map(
    placed,
    (pair) => {
      let pixel = pair[0];
      let start = pair[1];
      return square(pixel, cols, rows, 0.0, 0.0, cell, start);
    },
  );
  return [paths, starts];
}

/**
 * Draw every pixel immediately, with the grid centred on `(cx, cy)`.
 */
export function still(pixels, cols, rows, cx, cy, cell) {
  return $list.flat_map(
    pixels,
    (pixel) => { return square(pixel, cols, rows, cx, cy, cell, 0.0); },
  );
}
