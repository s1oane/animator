import builtins
import errors
import evaluator.{type Value, VInt, VList}
import gleam/list
import gleam/result
import parser

pub type Grid =
  List(List(Int))

const grid_size = 16

/// Run pixel-art source with the same parser and evaluator used for Path code.
pub fn evaluate(source: String) -> Result(Grid, String) {
  use frame <- result.try(parser.parse_program(source, builtins.global_frame()))
  use value <- result.try(
    evaluator.run("draw", [VInt(0)], frame)
    |> result.map_error(errors.error_message),
  )
  case value {
    VList(rows) ->
      case list.length(rows) == grid_size {
        True -> list.try_map(rows, row)
        False -> Error("Return exactly 16 grid rows.")
      }
    _ -> Error("Return a grid of 16 rows of colors.")
  }
}

fn row(value: Value) -> Result(List(Int), String) {
  case value {
    VList(cells) ->
      case list.length(cells) == grid_size {
        True -> list.try_map(cells, color)
        False -> Error("Each grid row must have exactly 16 cells.")
      }
    _ -> Error("Each grid row must have exactly 16 cells.")
  }
}

fn color(value: Value) -> Result(Int, String) {
  case value {
    VInt(color) if color >= -1 && color <= 16_777_215 -> Ok(color)
    _ -> Error("Use an RGB color or -1 for an empty cell.")
  }
}

@external(javascript, "./pixel_program_ffi.mjs", "drawingOptions")
pub fn options() -> List(#(String, String))

@external(javascript, "./pixel_program_ffi.mjs", "selectedDrawing")
pub fn selection() -> String

@external(javascript, "./pixel_program_ffi.mjs", "selectDrawing")
pub fn select(value: String) -> Nil

@external(javascript, "./pixel_program_ffi.mjs", "drawingSource")
pub fn source(value: String) -> String

@external(javascript, "./pixel_program_ffi.mjs", "paintUrl")
pub fn paint_url(value: String) -> String

@external(javascript, "./pixel_program_ffi.mjs", "renderGrid")
pub fn render_grid(grid: Grid) -> Nil

@external(javascript, "./pixel_program_ffi.mjs", "saveDrawing")
pub fn save(
  value: String,
  source: String,
  grid: Grid,
  as_copy: Bool,
) -> Result(String, String)
