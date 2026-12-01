//// The library of saved drawings. A drawing is a name and the source of its draw
//// function. Names and sources live in the browser's localStorage so they
//// survive closing the page.

import examples
import gleam/list
import gleam/result
import gleam/string

// ── localStorage (data_ffi.mjs) ───────────────────────────────────────────────

/// The string stored in localStorage under key, or an Error if there isn't one.
@external(javascript, "./data_ffi.mjs", "storageGet")
pub fn storage_get(key: String) -> Result(String, Nil)

/// Store value in localStorage under key, replacing anything already there. If that
/// isn't possible, this logs the reason to the browser console.
@external(javascript, "./data_ffi.mjs", "storageSet")
pub fn storage_set(key: String, value: String) -> Nil

// ── The new-drawing prompt (data_ffi.mjs) ─────────────────────────────────────

/// Prompt the user to name a new drawing; "" (empty string) means they
/// cancelled or left it blank.
@external(javascript, "./data_ffi.mjs", "promptDrawingName")
pub fn prompt_drawing_name(current: String) -> String

// ── Storage layout ────────────────────────────────────────────────────────────
//
// animator.drawing-names     newline-separated drawing names, in menu order
// animator.drawing.<name>    that drawing's source code
// animator.current-drawing   the name selected in the menu

const names_key = "animator.drawing-names"

const current_key = "animator.current-drawing"

// These titles were used by the earlier vector animal drawings.
const legacy_animals = [
  "snake", "rabbit", "cat", "elephant", "dog", "capybara", "axolotl",
  "platypus", "red_panda", "otter", "manul", "tarsier", "quokka",
  "przewalski_horse", "aye_aye",
]

const legacy_cleanup_key = "animator.legacy-animal-library-cleanup"

fn drawing_key(name: String) -> String {
  "animator.drawing." <> name
}

// ── Load / save ───────────────────────────────────────────────────────────────

/// Load the library from localStorage, or seed it from examples.all the first time.
pub fn load_library() -> List(#(String, String)) {
  case storage_get(names_key) {
    Error(_) -> seed_examples()
    Ok(names_blob) -> {
      let names =
        string.split(names_blob, "\n")
        |> list.filter(fn(name) { name != "" })
      let loaded =
        list.filter_map(clean_up_legacy_animals(names), fn(name) {
          storage_get(drawing_key(name))
          |> result.map(fn(source) { #(name, source) })
        })
      case loaded {
        [] -> seed_examples()
        _ -> loaded
      }
    }
  }
}

fn clean_up_legacy_animals(names: List(String)) -> List(String) {
  case storage_get(legacy_cleanup_key) {
    Ok(_) -> names
    Error(_) -> {
      let remaining =
        list.filter(names, fn(name) { !list.contains(legacy_animals, name) })
      case remaining == names {
        True -> Nil
        False -> save_names(remaining)
      }
      storage_set(legacy_cleanup_key, "done")
      remaining
    }
  }
}

fn seed_examples() -> List(#(String, String)) {
  storage_set(legacy_cleanup_key, "done")
  save_library(examples.all)
  case examples.all {
    [#(name, _), ..] -> save_current(name)
    [] -> Nil
  }
  examples.all
}

/// Persist every drawing's name and source.
pub fn save_library(drawings: List(#(String, String))) -> Nil {
  save_names(list.map(drawings, fn(d) { d.0 }))
  list.each(drawings, fn(d) {
    let #(name, source) = d
    save_drawing(name, source)
  })
}

fn save_names(names: List(String)) -> Nil {
  storage_set(names_key, string.join(names, "\n"))
}

/// Write one drawing's source as plain text (exactly what is in the editor,
/// whether or not it parses). Gradescope searches localStorage for that text.
pub fn save_drawing(name: String, source: String) -> Nil {
  storage_set(drawing_key(name), source)
}

/// Remember which drawing is selected.
pub fn save_current(name: String) -> Nil {
  storage_set(current_key, name)
}

/// The last selected drawing name, or the first library entry if missing.
pub fn load_current(drawings: List(#(String, String))) -> String {
  case storage_get(current_key) {
    Ok(name) ->
      case list.any(drawings, fn(d) { d.0 == name }) {
        True -> name
        False -> first_name(drawings)
      }
    Error(_) -> first_name(drawings)
  }
}

fn first_name(drawings: List(#(String, String))) -> String {
  case drawings {
    [#(name, _), ..] -> name
    [] -> "drawing"
  }
}

/// Source for name in the library, if present.
pub fn source_of(
  drawings: List(#(String, String)),
  name: String,
) -> Result(String, Nil) {
  list.find_map(drawings, fn(d) {
    case d.0 == name {
      True -> Ok(d.1)
      False -> Error(Nil)
    }
  })
}

/// Insert or replace the source for name in the in-memory library.
pub fn upsert_drawing(
  drawings: List(#(String, String)),
  name: String,
  source: String,
) -> List(#(String, String)) {
  case list.any(drawings, fn(d) { d.0 == name }) {
    True ->
      list.map(drawings, fn(d) {
        case d.0 == name {
          True -> #(name, source)
          False -> d
        }
      })
    False -> list.append(drawings, [#(name, source)])
  }
}

/// Update a drawing's source in memory and localStorage (for live edits).
pub fn update_drawing(
  drawings: List(#(String, String)),
  name: String,
  source: String,
) -> List(#(String, String)) {
  let drawings = upsert_drawing(drawings, name, source)
  save_drawing(name, source)
  drawings
}

/// Add a brand-new drawing, persist the whole library, and select it.
pub fn add_drawing(
  drawings: List(#(String, String)),
  name: String,
  source: String,
) -> List(#(String, String)) {
  let drawings = upsert_drawing(drawings, name, source)
  save_library(drawings)
  save_current(name)
  drawings
}
