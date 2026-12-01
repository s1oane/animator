//# sourceMappingURL=app.mjs.map
import * as $float from "../gleam_stdlib/gleam/float.mjs";
import * as $int from "../gleam_stdlib/gleam/int.mjs";
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import * as $string from "../gleam_stdlib/gleam/string.mjs";
import * as $lustre from "../lustre/lustre.mjs";
import * as $attr from "../lustre/lustre/attribute.mjs";
import * as $effect from "../lustre/lustre/effect.mjs";
import * as $element from "../lustre/lustre/element.mjs";
import * as $html from "../lustre/lustre/element/html.mjs";
import * as $event from "../lustre/lustre/event.mjs";
import * as $builtins from "./builtins.mjs";
import * as $data from "./data.mjs";
import * as $drawing from "./drawing.mjs";
import * as $editor from "./editor.mjs";
import * as $errors from "./errors.mjs";
import {
  Ok,
  Error,
  Empty as $Empty,
  List$Empty$const as $List$Empty$const,
  prepend as listPrepend,
  CustomType as $CustomType,
  makeError,
  isEqual,
} from "./gleam.mjs";
import * as $parser from "./parser.mjs";
import { startPixelEditor as start_pixel_editor } from "./pixel_editor.mjs";
import * as $pixel_program from "./pixel_program.mjs";
import { startPixelReveal as start_pixel_reveal } from "./pixel_reveal.mjs";
import * as $render from "./render.mjs";
import * as $shape from "./shape.mjs";

const FILEPATH = "src/app.gleam";

export class Model extends $CustomType {
  constructor(source, code_open, errors, shape_slider, speed, drawings, current) {
    super();
    this.source = source;
    this.code_open = code_open;
    this.errors = errors;
    this.shape_slider = shape_slider;
    this.speed = speed;
    this.drawings = drawings;
    this.current = current;
  }
}
export const Model$Model = (source, code_open, errors, shape_slider, speed, drawings, current) =>
  new Model(source, code_open, errors, shape_slider, speed, drawings, current);
export const Model$isModel = (value) => value instanceof Model;
export const Model$Model$source = (value) => value.source;
export const Model$Model$0 = (value) => value.source;
export const Model$Model$code_open = (value) => value.code_open;
export const Model$Model$1 = (value) => value.code_open;
export const Model$Model$errors = (value) => value.errors;
export const Model$Model$2 = (value) => value.errors;
export const Model$Model$shape_slider = (value) => value.shape_slider;
export const Model$Model$3 = (value) => value.shape_slider;
export const Model$Model$speed = (value) => value.speed;
export const Model$Model$4 = (value) => value.speed;
export const Model$Model$drawings = (value) => value.drawings;
export const Model$Model$5 = (value) => value.drawings;
export const Model$Model$current = (value) => value.current;
export const Model$Model$6 = (value) => value.current;

export class SetCode extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetCode = ($0) => new SetCode($0);
export const Msg$isSetCode = (value) => value instanceof SetCode;
export const Msg$SetCode$0 = (value) => value[0];

export class SetShapeSlider extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetShapeSlider = ($0) => new SetShapeSlider($0);
export const Msg$isSetShapeSlider = (value) => value instanceof SetShapeSlider;
export const Msg$SetShapeSlider$0 = (value) => value[0];

export class SetSpeed extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetSpeed = ($0) => new SetSpeed($0);
export const Msg$isSetSpeed = (value) => value instanceof SetSpeed;
export const Msg$SetSpeed$0 = (value) => value[0];

export class SelectDrawing extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SelectDrawing = ($0) => new SelectDrawing($0);
export const Msg$isSelectDrawing = (value) => value instanceof SelectDrawing;
export const Msg$SelectDrawing$0 = (value) => value[0];

export class SavePixelDrawing extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SavePixelDrawing = ($0) => new SavePixelDrawing($0);
export const Msg$isSavePixelDrawing = (value) =>
  value instanceof SavePixelDrawing;
export const Msg$SavePixelDrawing$0 = (value) => value[0];

export class ToggleCode extends $CustomType {}
export const Msg$ToggleCode$const = new ToggleCode();
export const Msg$ToggleCode = () => Msg$ToggleCode$const;
export const Msg$isToggleCode = (value) => value instanceof ToggleCode;

const default_code = "fn draw(shape_slider: Int) -> List(Path) {\n  [Path(Line(Point(0, 0), Point(100, 100)), 0, 10, 2)]\n}\n";

/**
 * Your app's public address, once you've deployed it in Problem 13, such as
 * "https://your-username.github.io/animator/".
 */
export const public_url = "https://s1oane.github.io/animator/";

/**
 * Set to True if you would like your app's URL included in the course gallery.
 */
export const include_app_in_gallery = true;

/**
 * A link to your video from Problem 14, which anyone with the link can watch.
 */
export const video_url = "https://drive.google.com/file/d/1gplwKiGrKQ-hiI7b0vtVWyBJdGSRighN/view?usp=sharing";

/**
 * Set to True if you would like your video included in the course gallery.
 */
export const include_video_in_gallery = true;

/**
 * Clear the canvas and pause so a broken program does not keep animating.
 * 
 * @ignore
 */
function stop_animation() {
  return $effect.from(
    (_) => {
      $render.set_drawing($List$Empty$const);
      $render.reset_clock();
      return $render.set_speed(0.0);
    },
  );
}

function render_paths(paths) {
  return $list.map(
    paths,
    (path) => { return $render.render_path(path, "white"); },
  );
}

/**
 * Replace the drawing without resetting the clock (e.g. shape slider drag).
 * 
 * @ignore
 */
function update_drawing(paths) {
  return $effect.from(
    (_) => { return $render.set_drawing(render_paths(paths)); },
  );
}

/**
 * Convert paths and push them to the canvas, restarting playback from the start.
 * 
 * @ignore
 */
function animate_paths(paths, speed) {
  return $effect.from(
    (_) => {
      $render.set_drawing(render_paths(paths));
      $render.reset_clock();
      return $render.set_speed(speed);
    },
  );
}

function run_source(shape_slider, source) {
  let $ = $parser.parse_program(source, $builtins.global_frame());
  if ($ instanceof Ok) {
    let program = $[0];
    let $1 = $drawing.try_draw(shape_slider, program);
    if ($1 instanceof Ok) {
      return $1;
    } else {
      let err = $1[0];
      return new Error(
        listPrepend($errors.error_message(err), $List$Empty$const),
      );
    }
  } else {
    let msg = $[0];
    return new Error(listPrepend(msg, $List$Empty$const));
  }
}

function apply_path_source(model, source, restart) {
  let $ = run_source(model.shape_slider, source);
  if ($ instanceof Ok) {
    let paths = $[0];
    let _block;
    if (restart) {
      _block = animate_paths(paths, model.speed);
    } else {
      _block = update_drawing(paths);
    }
    let effect = _block;
    return [
      new Model(
        source,
        model.code_open,
        $List$Empty$const,
        model.shape_slider,
        model.speed,
        model.drawings,
        model.current,
      ),
      effect,
    ];
  } else {
    let msgs = $[0];
    return [
      new Model(
        source,
        model.code_open,
        msgs,
        model.shape_slider,
        model.speed,
        model.drawings,
        model.current,
      ),
      stop_animation(),
    ];
  }
}

function is_pixel_drawing(model) {
  return $string.starts_with(model.current, "pixel:") && (isEqual(
    $data.source_of(model.drawings, model.current),
    new Error(undefined)
  ));
}

function apply_source(model, source, restart) {
  let $ = is_pixel_drawing(model);
  if ($) {
    let $1 = $pixel_program.evaluate(source);
    if ($1 instanceof Ok) {
      let grid = $1[0];
      return [
        new Model(
          source,
          model.code_open,
          $List$Empty$const,
          model.shape_slider,
          model.speed,
          model.drawings,
          model.current,
        ),
        $effect.from((_) => { return $pixel_program.render_grid(grid); }),
      ];
    } else {
      let message = $1[0];
      return [
        new Model(
          source,
          model.code_open,
          listPrepend(message, $List$Empty$const),
          model.shape_slider,
          model.speed,
          model.drawings,
          model.current,
        ),
        stop_animation(),
      ];
    }
  } else {
    return apply_path_source(model, source, restart);
  }
}

export function init(_) {
  let drawings = $data.load_library();
  let _block;
  let $1 = $pixel_program.selection();
  if ($1 === "") {
    let current = $data.load_current(drawings);
    $data.save_current(current);
    let _block$1;
    let $2 = $data.source_of(drawings, current);
    if ($2 instanceof Ok) {
      let s = $2[0];
      _block$1 = s;
    } else {
      _block$1 = default_code;
    }
    let source = _block$1;
    _block = [current, source];
  } else {
    let current = $1;
    _block = [current, $pixel_program.source(current)];
  }
  let $ = _block;
  let current = $[0];
  let source = $[1];
  let model = new Model(
    source,
    true,
    $List$Empty$const,
    10,
    1.0,
    drawings,
    current,
  );
  let $2 = apply_source(model, source, true);
  let model$1 = $2[0];
  let run_effect = $2[1];
  return [
    model$1,
    $effect.batch(
      listPrepend(
        $editor.mount(source, (var0) => { return new SetCode(var0); }),
        listPrepend(run_effect, $List$Empty$const),
      ),
    ),
  ];
}

function select_pixel(value) {
  return $effect.from((_) => { return $pixel_program.select(value); });
}

function save_pixel_drawing(model, as_copy) {
  let $ = is_pixel_drawing(model);
  if ($) {
    let $1 = $pixel_program.evaluate(model.source);
    if ($1 instanceof Ok) {
      let grid = $1[0];
      let $2 = $pixel_program.save(model.current, model.source, grid, as_copy);
      if ($2 instanceof Ok) {
        let name = $2[0];
        return [
          new Model(
            model.source,
            model.code_open,
            $List$Empty$const,
            model.shape_slider,
            model.speed,
            model.drawings,
            name,
          ),
          $effect.batch(
            listPrepend(
              select_pixel(name),
              listPrepend(
                $effect.from(
                  (_) => { return $pixel_program.render_grid(grid); },
                ),
                $List$Empty$const,
              ),
            ),
          ),
        ];
      } else {
        let message = $2[0];
        return [
          new Model(
            model.source,
            model.code_open,
            listPrepend(message, $List$Empty$const),
            model.shape_slider,
            model.speed,
            model.drawings,
            model.current,
          ),
          $effect.none(),
        ];
      }
    } else {
      let message = $1[0];
      return [
        new Model(
          model.source,
          model.code_open,
          listPrepend(message, $List$Empty$const),
          model.shape_slider,
          model.speed,
          model.drawings,
          model.current,
        ),
        $effect.none(),
      ];
    }
  } else {
    return [model, $effect.none()];
  }
}

function leave_pixel(model) {
  let $ = is_pixel_drawing(model);
  if ($) {
    return select_pixel("");
  } else {
    return $effect.none();
  }
}

function open_drawing(model, name) {
  let _block;
  let $ = is_pixel_drawing(model);
  if ($) {
    _block = model.drawings;
  } else {
    _block = $data.update_drawing(model.drawings, model.current, model.source);
  }
  let drawings = _block;
  let reset_selection = leave_pixel(model);
  let $1 = $data.source_of(drawings, name);
  if ($1 instanceof Ok) {
    let source = $1[0];
    $data.save_current(name);
    let model$1 = new Model(
      model.source,
      model.code_open,
      model.errors,
      model.shape_slider,
      model.speed,
      drawings,
      name,
    );
    let $2 = apply_source(model$1, source, true);
    let model$2 = $2[0];
    let run_effect = $2[1];
    return [
      model$2,
      $effect.batch(
        listPrepend(
          reset_selection,
          listPrepend(
            $editor.mount(source, (var0) => { return new SetCode(var0); }),
            listPrepend(run_effect, $List$Empty$const),
          ),
        ),
      ),
    ];
  } else {
    return [
      new Model(
        model.source,
        model.code_open,
        model.errors,
        model.shape_slider,
        model.speed,
        drawings,
        model.current,
      ),
      $effect.none(),
    ];
  }
}

function open_pixel_drawing(model, name) {
  let source = $pixel_program.source(name);
  let $ = apply_source(
    new Model(
      model.source,
      model.code_open,
      model.errors,
      model.shape_slider,
      model.speed,
      model.drawings,
      name,
    ),
    source,
    true,
  );
  let model$1 = $[0];
  let render = $[1];
  return [
    model$1,
    $effect.batch(
      listPrepend(
        select_pixel(name),
        listPrepend(
          $editor.mount(source, (var0) => { return new SetCode(var0); }),
          listPrepend(render, $List$Empty$const),
        ),
      ),
    ),
  ];
}

function create_drawing(model) {
  let name = $string.trim($data.prompt_drawing_name());
  if (name === "") {
    return [model, $effect.none()];
  } else {
    let name$1 = name;
    let $ = $data.source_of(model.drawings, name$1);
    if ($ instanceof Ok) {
      return open_drawing(model, name$1);
    } else {
      let reset_selection = leave_pixel(model);
      let drawings = $data.add_drawing(model.drawings, name$1, default_code);
      let model$1 = new Model(
        model.source,
        model.code_open,
        model.errors,
        model.shape_slider,
        model.speed,
        drawings,
        name$1,
      );
      let $1 = apply_source(model$1, default_code, true);
      let model$2 = $1[0];
      let run_effect = $1[1];
      return [
        model$2,
        $effect.batch(
          listPrepend(
            reset_selection,
            listPrepend(
              $editor.mount(
                default_code,
                (var0) => { return new SetCode(var0); },
              ),
              listPrepend(run_effect, $List$Empty$const),
            ),
          ),
        ),
      ];
    }
  }
}

export function update(model, msg) {
  if (msg instanceof SetCode) {
    let text = msg[0];
    let _block;
    let $ = is_pixel_drawing(model);
    if ($) {
      _block = model.drawings;
    } else {
      _block = $data.update_drawing(model.drawings, model.current, text);
    }
    let drawings = _block;
    return apply_source(
      new Model(
        model.source,
        model.code_open,
        model.errors,
        model.shape_slider,
        model.speed,
        drawings,
        model.current,
      ),
      text,
      true,
    );
  } else if (msg instanceof SetShapeSlider) {
    let n = msg[0];
    return apply_source(
      new Model(
        model.source,
        model.code_open,
        model.errors,
        n,
        model.speed,
        model.drawings,
        model.current,
      ),
      model.source,
      false,
    );
  } else if (msg instanceof SetSpeed) {
    let rate = msg[0];
    return [
      new Model(
        model.source,
        model.code_open,
        model.errors,
        model.shape_slider,
        rate,
        model.drawings,
        model.current,
      ),
      $effect.from((_) => { return $render.set_speed(rate); }),
    ];
  } else if (msg instanceof SelectDrawing) {
    let $ = msg[0];
    if ($ === "") {
      return create_drawing(model);
    } else {
      let name = $;
      let $1 = $data.source_of(model.drawings, name);
      let $2 = $string.starts_with(name, "pixel:");
      if ($1 instanceof Error && $2) {
        return open_pixel_drawing(model, name);
      } else {
        return open_drawing(model, name);
      }
    }
  } else if (msg instanceof SavePixelDrawing) {
    let as_copy = msg[0];
    return save_pixel_drawing(model, as_copy);
  } else {
    return [
      new Model(
        model.source,
        !model.code_open,
        model.errors,
        model.shape_slider,
        model.speed,
        model.drawings,
        model.current,
      ),
      $effect.none(),
    ];
  }
}

/**
 * Gleam's float.parse rejects whole numbers like "-2" and "2" (no decimal
 * point). Range inputs and Gradescope both emit those at the slider ends.
 * 
 * @ignore
 */
function parse_speed(v) {
  let $ = $float.parse(v);
  if ($ instanceof Ok) {
    return $;
  } else {
    let $1 = $int.parse(v);
    if ($1 instanceof Ok) {
      let n = $1[0];
      return new Ok($int.to_float(n));
    } else {
      return new Error(undefined);
    }
  }
}

function view_sliders(model) {
  return $html.div(
    listPrepend($attr.class$("playback-controls"), $List$Empty$const),
    listPrepend(
      $html.label(
        $List$Empty$const,
        listPrepend(
          $html.text("Shape"),
          listPrepend(
            $html.input(
              listPrepend(
                $attr.type_("range"),
                listPrepend(
                  $attr.min("0"),
                  listPrepend(
                    $attr.max("100"),
                    listPrepend(
                      $attr.step("1"),
                      listPrepend(
                        $attr.value($int.to_string(model.shape_slider)),
                        listPrepend(
                          $attr.attribute("data-test-id", "shape-slider"),
                          listPrepend(
                            $event.on_input(
                              (v) => {
                                let $ = $int.parse(v);
                                if ($ instanceof Ok) {
                                  let n = $[0];
                                  return new SetShapeSlider(n);
                                } else {
                                  return new SetShapeSlider(model.shape_slider);
                                }
                              },
                            ),
                            $List$Empty$const,
                          ),
                        ),
                      ),
                    ),
                  ),
                ),
              ),
            ),
            $List$Empty$const,
          ),
        ),
      ),
      listPrepend(
        $html.label(
          $List$Empty$const,
          listPrepend(
            $html.text("Speed"),
            listPrepend(
              $html.input(
                listPrepend(
                  $attr.type_("range"),
                  listPrepend(
                    $attr.min("-2"),
                    listPrepend(
                      $attr.max("2"),
                      listPrepend(
                        $attr.step("0.1"),
                        listPrepend(
                          $attr.value($float.to_string(model.speed)),
                          listPrepend(
                            $attr.attribute("data-test-id", "speed-slider"),
                            listPrepend(
                              $event.on_input(
                                (v) => {
                                  let $ = parse_speed(v);
                                  if ($ instanceof Ok) {
                                    let rate = $[0];
                                    return new SetSpeed(rate);
                                  } else {
                                    return new SetSpeed(model.speed);
                                  }
                                },
                              ),
                              $List$Empty$const,
                            ),
                          ),
                        ),
                      ),
                    ),
                  ),
                ),
              ),
              $List$Empty$const,
            ),
          ),
        ),
        $List$Empty$const,
      ),
    ),
  );
}

function view_reveal_code(model) {
  let $ = model.code_open;
  if ($) {
    return $element.none();
  } else {
    return $html.button(
      listPrepend(
        $attr.class$("icon-btn reveal-code"),
        listPrepend(
          $attr.attribute("title", "Show code"),
          listPrepend($event.on_click(Msg$ToggleCode$const), $List$Empty$const),
        ),
      ),
      listPrepend($html.text("⟩"), $List$Empty$const),
    );
  }
}

function view_anim(model) {
  return $html.div(
    listPrepend($attr.class$("canvas-area"), $List$Empty$const),
    listPrepend(
      view_reveal_code(model),
      listPrepend(
        $html.a(
          listPrepend(
            $attr.class$("pixel-reveal-link"),
            listPrepend($attr.href("?"), $List$Empty$const),
          ),
          listPrepend($html.text("Pixel Reveal ↗"), $List$Empty$const),
        ),
        listPrepend(
          $html.canvas(
            listPrepend(
              $attr.id("animation-canvas"),
              listPrepend($attr.class$("canvas"), $List$Empty$const),
            ),
          ),
          listPrepend(
            (() => {
              let $ = is_pixel_drawing(model);
              if ($) {
                return $element.none();
              } else {
                return view_sliders(model);
              }
            })(),
            $List$Empty$const,
          ),
        ),
      ),
    ),
  );
}

function view_pixel_controls(model) {
  let $ = is_pixel_drawing(model);
  if ($) {
    let is_new = model.current === "pixel:";
    let _block;
    let $1 = model.source === $pixel_program.source(model.current);
    if (is_new) {
      _block = "New pixel drawing";
    } else if ($1) {
      _block = "Saved to Pixel Reveal";
    } else {
      _block = "Unsaved changes";
    }
    let status = _block;
    return $html.div(
      listPrepend($attr.class$("pixel-code-tools"), $List$Empty$const),
      listPrepend(
        $html.div(
          listPrepend($attr.class$("pixel-code-actions"), $List$Empty$const),
          listPrepend(
            $html.button(
              listPrepend(
                $attr.class$("icon-btn"),
                listPrepend(
                  $event.on_click(new SavePixelDrawing(false)),
                  $List$Empty$const,
                ),
              ),
              listPrepend($html.text("Save to game"), $List$Empty$const),
            ),
            listPrepend(
              (() => {
                if (is_new) {
                  return $element.none();
                } else {
                  return $html.button(
                    listPrepend(
                      $attr.class$("icon-btn"),
                      listPrepend(
                        $event.on_click(new SavePixelDrawing(true)),
                        $List$Empty$const,
                      ),
                    ),
                    listPrepend($html.text("Save as new"), $List$Empty$const),
                  );
                }
              })(),
              listPrepend(
                $html.a(
                  listPrepend(
                    $attr.href($pixel_program.paint_url(model.current)),
                    $List$Empty$const,
                  ),
                  listPrepend($html.text("Paint on grid"), $List$Empty$const),
                ),
                $List$Empty$const,
              ),
            ),
          ),
        ),
        listPrepend(
          $html.p(
            listPrepend($attr.attribute("role", "status"), $List$Empty$const),
            listPrepend($html.text(status), $List$Empty$const),
          ),
          $List$Empty$const,
        ),
      ),
    );
  } else {
    return $element.none();
  }
}

function view_error_popup(model) {
  let $ = model.errors;
  if ($ instanceof $Empty) {
    return $element.none();
  } else {
    let errs = $;
    return $html.div(
      listPrepend($attr.class$("error-popup"), $List$Empty$const),
      listPrepend(
        $html.div(
          listPrepend($attr.class$("error-popup-title"), $List$Empty$const),
          listPrepend($html.text("error"), $List$Empty$const),
        ),
        listPrepend(
          $html.ul(
            listPrepend($attr.class$("error-popup-list"), $List$Empty$const),
            $list.map(
              errs,
              (msg) => {
                return $html.li(
                  listPrepend(
                    $attr.class$("error-popup-item"),
                    $List$Empty$const,
                  ),
                  listPrepend($html.text(msg), $List$Empty$const),
                );
              },
            ),
          ),
          $List$Empty$const,
        ),
      ),
    );
  }
}

function view_drawing_select(model) {
  let options = $list.map(
    model.drawings,
    (d) => {
      let name = d[0];
      return $html.option(
        listPrepend(
          $attr.value(name),
          listPrepend($attr.selected(name === model.current), $List$Empty$const),
        ),
        name,
      );
    },
  );
  let pixel_options = $list.map(
    $pixel_program.options(),
    (option) => {
      let value = option[0];
      let name = option[1];
      return $html.option(
        listPrepend(
          $attr.value(value),
          listPrepend(
            $attr.selected(value === model.current),
            $List$Empty$const,
          ),
        ),
        name,
      );
    },
  );
  return $html.select(
    listPrepend(
      $attr.class$("drawing-select"),
      listPrepend(
        $attr.attribute("data-test-id", "drawing-select"),
        listPrepend(
          $attr.value(model.current),
          listPrepend(
            $event.on_change((var0) => { return new SelectDrawing(var0); }),
            $List$Empty$const,
          ),
        ),
      ),
    ),
    $list.append(
      options,
      listPrepend(
        $html.optgroup(
          listPrepend($attr.attribute("label", "Pixel art"), $List$Empty$const),
          pixel_options,
        ),
        listPrepend(
          $html.option(
            listPrepend($attr.value(""), $List$Empty$const),
            "New drawing…",
          ),
          listPrepend(
            $html.option(
              listPrepend(
                $attr.value("pixel:"),
                listPrepend(
                  $attr.selected(model.current === "pixel:"),
                  $List$Empty$const,
                ),
              ),
              "New pixel drawing…",
            ),
            $List$Empty$const,
          ),
        ),
      ),
    ),
  );
}

export function view(model) {
  let _block;
  let $ = model.code_open;
  if ($) {
    _block = "app";
  } else {
    _block = "app code-hidden";
  }
  let app_class = _block;
  return $html.div(
    listPrepend($attr.class$(app_class), $List$Empty$const),
    listPrepend(
      $html.div(
        listPrepend($attr.class$("code-col"), $List$Empty$const),
        listPrepend(
          $editor.view_panel(
            Msg$ToggleCode$const,
            view_drawing_select(model),
            $element.fragment(
              listPrepend(
                view_error_popup(model),
                listPrepend(view_pixel_controls(model), $List$Empty$const),
              ),
            ),
          ),
          $List$Empty$const,
        ),
      ),
      listPrepend(view_anim(model), $List$Empty$const),
    ),
  );
}

export function main() {
  let $ = start_pixel_reveal();
  if ($) {
    return undefined;
  } else {
    let $1 = start_pixel_editor($data.load_library, $data.save_current);
    if ($1) {
      return undefined;
    } else {
      let app = $lustre.application(init, update, view);
      let $2 = $lustre.start(app, "#app", undefined);
      if (!($2 instanceof Ok)) {
        throw makeError(
          "let_assert",
          FILEPATH,
          "app",
          537,
          "main",
          "Pattern match failed, no pattern matched the value.",
          {
            value: $2,
            start: 16969,
            end: 17018,
            pattern_start: 16980,
            pattern_end: 16985
          }
        )
      }
      return undefined;
    }
  }
}
