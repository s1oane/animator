//# sourceMappingURL=data.mjs.map
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import * as $result from "../gleam_stdlib/gleam/result.mjs";
import * as $string from "../gleam_stdlib/gleam/string.mjs";
import {
  storageGet as storage_get,
  storageSet as storage_set,
  promptDrawingName as prompt_drawing_name,
} from "./data_ffi.mjs";
import * as $examples from "./examples.mjs";
import {
  Ok,
  Error,
  toList,
  Empty as $Empty,
  List$Empty$const as $List$Empty$const,
  prepend as listPrepend,
  isEqual,
} from "./gleam.mjs";

export { prompt_drawing_name, storage_get, storage_set };

const current_key = "animator.current-drawing";

const names_key = "animator.drawing-names";

const legacy_cleanup_key = "animator.legacy-animal-library-cleanup";

const legacy_animals = /* @__PURE__ */ toList([
  "snake",
  "rabbit",
  "cat",
  "elephant",
  "dog",
  "capybara",
  "axolotl",
  "platypus",
  "red_panda",
  "otter",
  "manul",
  "tarsier",
  "quokka",
  "przewalski_horse",
  "aye_aye",
]);

function drawing_key(name) {
  return "animator.drawing." + name;
}

/**
 * Remember which drawing is selected.
 */
export function save_current(name) {
  return storage_set(current_key, name);
}

/**
 * Write one drawing's source as plain text (exactly what is in the editor,
 * whether or not it parses). Gradescope searches localStorage for that text.
 */
export function save_drawing(name, source) {
  return storage_set(drawing_key(name), source);
}

function save_names(names) {
  return storage_set(names_key, $string.join(names, "\n"));
}

/**
 * Persist every drawing's name and source.
 */
export function save_library(drawings) {
  save_names($list.map(drawings, (d) => { return d[0]; }));
  return $list.each(
    drawings,
    (d) => {
      let name = d[0];
      let source = d[1];
      return save_drawing(name, source);
    },
  );
}

function seed_examples() {
  storage_set(legacy_cleanup_key, "done");
  save_library($examples.all);
  let $ = $examples.all;
  if ($ instanceof $Empty) {
    undefined;
  } else {
    let name = $.head[0];
    save_current(name);
  }
  return $examples.all;
}

function clean_up_legacy_animals(names) {
  let $ = storage_get(legacy_cleanup_key);
  if ($ instanceof Ok) {
    return names;
  } else {
    let remaining = $list.filter(
      names,
      (name) => { return !$list.contains(legacy_animals, name); },
    );
    let $1 = isEqual(remaining, names);
    if ($1) {
      undefined;
    } else {
      save_names(remaining);
    }
    storage_set(legacy_cleanup_key, "done");
    return remaining;
  }
}

/**
 * Load the library from localStorage, or seed it from examples.all the first time.
 */
export function load_library() {
  let $ = storage_get(names_key);
  if ($ instanceof Ok) {
    let names_blob = $[0];
    let _block;
    let _pipe = $string.split(names_blob, "\n");
    _block = $list.filter(_pipe, (name) => { return name !== ""; });
    let names = _block;
    let loaded = $list.filter_map(
      clean_up_legacy_animals(names),
      (name) => {
        let _pipe$1 = storage_get(drawing_key(name));
        return $result.map(_pipe$1, (source) => { return [name, source]; });
      },
    );
    if (loaded instanceof $Empty) {
      return seed_examples();
    } else {
      return loaded;
    }
  } else {
    return seed_examples();
  }
}

function first_name(drawings) {
  if (drawings instanceof $Empty) {
    return "drawing";
  } else {
    let name = drawings.head[0];
    return name;
  }
}

/**
 * The last selected drawing name, or the first library entry if missing.
 */
export function load_current(drawings) {
  let $ = storage_get(current_key);
  if ($ instanceof Ok) {
    let name = $[0];
    let $1 = $list.any(drawings, (d) => { return d[0] === name; });
    if ($1) {
      return name;
    } else {
      return first_name(drawings);
    }
  } else {
    return first_name(drawings);
  }
}

/**
 * Source for name in the library, if present.
 */
export function source_of(drawings, name) {
  return $list.find_map(
    drawings,
    (d) => {
      let $ = d[0] === name;
      if ($) {
        return new Ok(d[1]);
      } else {
        return new Error(undefined);
      }
    },
  );
}

/**
 * Insert or replace the source for name in the in-memory library.
 */
export function upsert_drawing(drawings, name, source) {
  let $ = $list.any(drawings, (d) => { return d[0] === name; });
  if ($) {
    return $list.map(
      drawings,
      (d) => {
        let $1 = d[0] === name;
        if ($1) {
          return [name, source];
        } else {
          return d;
        }
      },
    );
  } else {
    return $list.append(
      drawings,
      listPrepend([name, source], $List$Empty$const),
    );
  }
}

/**
 * Update a drawing's source in memory and localStorage (for live edits).
 */
export function update_drawing(drawings, name, source) {
  let drawings$1 = upsert_drawing(drawings, name, source);
  save_drawing(name, source);
  return drawings$1;
}

/**
 * Add a brand-new drawing, persist the whole library, and select it.
 */
export function add_drawing(drawings, name, source) {
  let drawings$1 = upsert_drawing(drawings, name, source);
  save_library(drawings$1);
  save_current(name);
  return drawings$1;
}
