//// Turn a hand-made pixel grid into paths the animator already knows how to draw.
////
//// Each nonempty cell becomes a stack of short horizontal lines. The canvas
//// strokes those lines, and each pixel's start time is when it pops in. Empty
//// cells are left out, so only ink is part of the reveal.

import gleam/float
import gleam/int
import gleam/list
import gleam/string
import render.{type RenderPath}
import shape.{Line, Path, Point}

/// One colored cell. Column and row start at the top-left of the grid.
pub type Pixel {
  Pixel(col: Int, row: Int, color: String)
}

/// How long a full reveal takes, in the animator's clock units (tenths of a second).
pub const reveal_duration = 200.0

const band = 4.0

const max_span = 740.0

/// Read a grid. `palette` maps a one-character name to a CSS color. "." and
/// spaces are empty. Any other character must be in the palette.
pub fn from_rows(
  rows: List(String),
  palette: List(#(String, String)),
) -> #(List(Pixel), Int, Int) {
  let height = list.length(rows)
  let width =
    list.fold(rows, 0, fn(widest, row) { int.max(widest, string.length(row)) })
  let pixels =
    rows
    |> list.index_map(fn(row, r) { row_pixels(row, r, palette) })
    |> list.flatten
  #(pixels, width, height)
}

/// Shuffle the nonempty pixels and schedule them at even intervals across
/// `reveal_duration`, centred on the canvas. The float list is one start time
/// per pixel, in the same order the paths were built.
pub fn animate(
  pixels: List(Pixel),
  cols: Int,
  rows: Int,
) -> #(List(RenderPath), List(Float)) {
  let cell = fit_cell(cols, rows)
  let count = list.length(pixels)
  let placed =
    pixels
    |> list.shuffle
    |> list.index_map(fn(pixel, index) { #(pixel, start_time(index, count)) })
  let starts = list.map(placed, fn(pair) { pair.1 })
  let paths =
    list.flat_map(placed, fn(pair) {
      let #(pixel, start) = pair
      square(pixel, cols, rows, 0.0, 0.0, cell, start)
    })
  #(paths, starts)
}

/// Draw every pixel immediately, with the grid centred on `(cx, cy)`.
pub fn still(
  pixels: List(Pixel),
  cols: Int,
  rows: Int,
  cx: Float,
  cy: Float,
  cell: Float,
) -> List(RenderPath) {
  list.flat_map(pixels, fn(pixel) {
    square(pixel, cols, rows, cx, cy, cell, 0.0)
  })
}

fn row_pixels(
  row: String,
  r: Int,
  palette: List(#(String, String)),
) -> List(Pixel) {
  row
  |> string.to_graphemes
  |> list.index_map(fn(ch, c) {
    case ch {
      "." | " " -> Error(Nil)
      _ -> Ok(Pixel(col: c, row: r, color: color_of(palette, ch)))
    }
  })
  |> list.filter_map(fn(pixel) { pixel })
}

fn color_of(palette: List(#(String, String)), ch: String) -> String {
  case list.key_find(palette, ch) {
    Ok(color) -> color
    Error(_) -> panic as { "Unknown pixel '" <> ch <> "'" }
  }
}

fn start_time(index: Int, count: Int) -> Float {
  case count <= 1 {
    True -> 0.0
    False ->
      int.to_float(index) *. reveal_duration /. int.to_float(count - 1)
  }
}

/// Largest multiple of `band` that keeps the grid inside the canvas.
fn fit_cell(cols: Int, rows: Int) -> Float {
  let span = int.max(int.max(cols, rows), 1)
  let raw = max_span /. int.to_float(span)
  let bands = int.max(float.truncate(float.floor(raw /. band)), 3)
  int.to_float(bands) *. band
}

/// Fill one cell with horizontal strokes. Round line-caps would turn a single
/// stroke into a circle, so several thin bands tile a square instead.
fn square(
  pixel: Pixel,
  cols: Int,
  rows: Int,
  cx: Float,
  cy: Float,
  cell: Float,
  start: Float,
) -> List(RenderPath) {
  let width = cell *. int.to_float(cols)
  let height = cell *. int.to_float(rows)
  let left = cx -. width /. 2.0 +. int.to_float(pixel.col) *. cell
  let top = cy -. height /. 2.0 +. int.to_float(pixel.row) *. cell
  let bands = int.max(float.truncate(cell /. band), 1)
  let bleed = 0.7
  int.range(0, bands, [], list.prepend)
  |> list.reverse
  |> list.map(fn(i) {
    let y = top +. band *. int.to_float(i) +. band /. 2.0
    let x1 = left +. band /. 2.0 -. bleed
    let x2 = left +. cell -. band /. 2.0 +. bleed
    let thick = band +. bleed *. 2.0
    let path = Path(Line(Point(x1, y), Point(x2, y)), start, start, thick)
    render.render_path(path, pixel.color)
  })
}
