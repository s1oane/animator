//# sourceMappingURL=pixel_program.mjs.map
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import * as $result from "../gleam_stdlib/gleam/result.mjs";
import * as $builtins from "./builtins.mjs";
import * as $errors from "./errors.mjs";
import * as $evaluator from "./evaluator.mjs";
import { VInt, VList } from "./evaluator.mjs";
import {
  Ok,
  Error,
  List$Empty$const as $List$Empty$const,
  prepend as listPrepend,
} from "./gleam.mjs";
import * as $parser from "./parser.mjs";
import {
  drawingOptions as options,
  selectedDrawing as selection,
  selectDrawing as select,
  drawingSource as source,
  paintUrl as paint_url,
  renderGrid as render_grid,
  saveDrawing as save,
} from "./pixel_program_ffi.mjs";

export { options, paint_url, render_grid, save, select, selection, source };

const grid_size = 16;

function color(value) {
  if (value instanceof VInt) {
    let color$1 = value[0];
    if ((color$1 >= -1) && (color$1 <= 16_777_215)) {
      return new Ok(color$1);
    } else {
      return new Error("Use an RGB color or -1 for an empty cell.");
    }
  } else {
    return new Error("Use an RGB color or -1 for an empty cell.");
  }
}

function row(value) {
  if (value instanceof VList) {
    let cells = value[0];
    let $ = $list.length(cells) === grid_size;
    if ($) {
      return $list.try_map(cells, color);
    } else {
      return new Error("Each grid row must have exactly 16 cells.");
    }
  } else {
    return new Error("Each grid row must have exactly 16 cells.");
  }
}

/**
 * Run pixel-art source with the same parser and evaluator used for Path code.
 */
export function evaluate(source) {
  return $result.try$(
    $parser.parse_program(source, $builtins.global_frame()),
    (frame) => {
      return $result.try$(
        (() => {
          let _pipe = $evaluator.run(
            "draw",
            listPrepend(new VInt(0), $List$Empty$const),
            frame,
          );
          return $result.map_error(_pipe, $errors.error_message);
        })(),
        (value) => {
          if (value instanceof VList) {
            let rows = value[0];
            let $ = $list.length(rows) === grid_size;
            if ($) {
              return $list.try_map(rows, row);
            } else {
              return new Error("Return exactly 16 grid rows.");
            }
          } else {
            return new Error("Return a grid of 16 rows of colors.");
          }
        },
      );
    },
  );
}
