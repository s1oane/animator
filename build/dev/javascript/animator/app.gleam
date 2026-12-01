//// Animator -- an application for program-generated drawings.

import builtins
import data
import drawing
import editor
import errors
import gleam/float
import gleam/int
import gleam/list
import gleam/string
import lustre
import lustre/attribute as attr
import lustre/effect.{type Effect}
import lustre/element.{type Element}
import lustre/element/html
import lustre/event
import parser
import pixel_program
import render
import shape.{type Path}

/// Your app's public address, once you've deployed it in Problem 13, such as
/// "https://your-username.github.io/animator/".
pub const public_url = "https://s1oane.github.io/animator/"

/// Set to True if you would like your app's URL included in the course gallery.
pub const include_app_in_gallery = True

/// A link to your video from Problem 14, which anyone with the link can watch.
pub const video_url = "https://drive.google.com/file/d/1gplwKiGrKQ-hiI7b0vtVWyBJdGSRighN/view?usp=sharing"

/// Set to True if you would like your video included in the course gallery.
pub const include_video_in_gallery = True

const default_code = "fn draw(shape_slider: Int) -> List(Path) {\n  [Path(Line(Point(0, 0), Point(100, 100)), 0, 10, 2)]\n}\n"

// ── Model ──────────────────────────────────────────────────────────────────────

pub type Model {
  Model(
    // The code in the editor.
    source: String,
    // Whether the code editor is shown.
    code_open: Bool,
    // Parse/eval error messages shown below the editor; empty when code is ok.
    errors: List(String),
    // Value passed to draw as shape_slider, in [0, 100].
    shape_slider: Int,
    // Animation speed multiplier; negative plays backward.
    speed: Float,
    // Saved drawings: name and source, kept in localStorage.
    drawings: List(#(String, String)),
    // Name of the open path drawing or the library key of the open pixel art.
    current: String,
  )
}

pub type Msg {
  SetCode(String)
  SetShapeSlider(Int)
  SetSpeed(Float)
  SelectDrawing(String)
  SavePixelDrawing(Bool)

  // Layout controls
  ToggleCode
}

// ── Init ───────────────────────────────────────────────────────────────────────

pub fn init(_flags: Nil) -> #(Model, Effect(Msg)) {
  let drawings = data.load_library()
  let #(current, source) = case pixel_program.selection() {
    "" -> {
      let current = data.load_current(drawings)
      data.save_current(current)
      let source = case data.source_of(drawings, current) {
        Ok(s) -> s
        Error(_) -> default_code
      }
      #(current, source)
    }
    current -> #(current, pixel_program.source(current))
  }
  let model =
    Model(
      source: source,
      code_open: True,
      errors: [],
      shape_slider: 10,
      speed: 1.0,
      drawings: drawings,
      current: current,
    )
  // Evaluate immediately so a restored broken drawing shows its error and
  // draws nothing, without waiting for a follow-up SetCode.
  let #(model, run_effect) = apply_source(model, source, True)
  #(model, effect.batch([editor.mount(source, SetCode), run_effect]))
}

// Parse and evaluate a draw function at the given shape-slider value, returning
// the rendered paths on success, or human-readable error messages on failure.
fn run_source(
  shape_slider: Int,
  source: String,
) -> Result(List(Path), List(String)) {
  case parser.parse_program(source, builtins.global_frame()) {
    Error(msg) -> Error([msg])
    Ok(program) ->
      case drawing.try_draw(shape_slider, program) {
        Ok(paths) -> Ok(paths)
        Error(err) -> Error([errors.error_message(err)])
      }
  }
}

// ── Update ─────────────────────────────────────────────────────────────────────

pub fn update(model: Model, msg: Msg) -> #(Model, Effect(Msg)) {
  case msg {
    ToggleCode -> #(Model(..model, code_open: !model.code_open), effect.none())

    // Path code autosaves. Pixel code previews immediately and is saved to the
    // game by the explicit save action.
    SetCode(text) -> {
      let drawings = case is_pixel_drawing(model) {
        True -> model.drawings
        False -> data.update_drawing(model.drawings, model.current, text)
      }
      apply_source(Model(..model, drawings: drawings), text, True)
    }

    // Dragging the shape slider re-runs draw; keep the clock so a finished
    // drawing stays complete instead of restarting.
    SetShapeSlider(n) ->
      apply_source(Model(..model, shape_slider: n), model.source, False)

    SetSpeed(rate) -> #(
      Model(..model, speed: rate),
      effect.from(fn(_dispatch) { render.set_speed(rate) }),
    )

    // "" is reserved for "New drawing…"; Gradescope treats any other value as a drawing.
    SelectDrawing("") -> create_drawing(model)
    SelectDrawing(name) -> {
      case
        data.source_of(model.drawings, name),
        string.starts_with(name, "pixel:")
      {
        Error(_), True -> open_pixel_drawing(model, name)
        _, _ -> open_drawing(model, name)
      }
    }

    SavePixelDrawing(as_copy) -> save_pixel_drawing(model, as_copy)
  }
}

fn is_pixel_drawing(model: Model) -> Bool {
  string.starts_with(model.current, "pixel:")
  && data.source_of(model.drawings, model.current) == Error(Nil)
}

fn apply_source(
  model: Model,
  source: String,
  restart: Bool,
) -> #(Model, Effect(Msg)) {
  case is_pixel_drawing(model) {
    True ->
      case pixel_program.evaluate(source) {
        Ok(grid) -> #(
          Model(..model, source: source, errors: []),
          effect.from(fn(_) { pixel_program.render_grid(grid) }),
        )
        Error(message) -> #(
          Model(..model, source: source, errors: [message]),
          stop_animation(),
        )
      }
    False -> apply_path_source(model, source, restart)
  }
}

fn apply_path_source(
  model: Model,
  source: String,
  restart: Bool,
) -> #(Model, Effect(Msg)) {
  case run_source(model.shape_slider, source) {
    Ok(paths) -> {
      let effect = case restart {
        True -> animate_paths(paths, model.speed)
        False -> update_drawing(paths)
      }
      #(Model(..model, errors: [], source: source), effect)
    }
    Error(msgs) -> #(
      Model(..model, errors: msgs, source: source),
      stop_animation(),
    )
  }
}

fn select_pixel(value: String) -> Effect(Msg) {
  effect.from(fn(_) { pixel_program.select(value) })
}

fn leave_pixel(model: Model) -> Effect(Msg) {
  case is_pixel_drawing(model) {
    True -> select_pixel("")
    False -> effect.none()
  }
}

fn open_pixel_drawing(model: Model, name: String) -> #(Model, Effect(Msg)) {
  let source = pixel_program.source(name)
  let #(model, render) =
    apply_source(Model(..model, current: name), source, True)
  #(
    model,
    effect.batch([select_pixel(name), editor.mount(source, SetCode), render]),
  )
}

fn save_pixel_drawing(model: Model, as_copy: Bool) -> #(Model, Effect(Msg)) {
  case is_pixel_drawing(model) {
    False -> #(model, effect.none())
    True ->
      case pixel_program.evaluate(model.source) {
        Error(message) -> #(Model(..model, errors: [message]), effect.none())
        Ok(grid) ->
          case pixel_program.save(model.current, model.source, grid, as_copy) {
            Ok(name) -> #(
              Model(..model, current: name, errors: []),
              effect.batch([
                select_pixel(name),
                effect.from(fn(_) { pixel_program.render_grid(grid) }),
              ]),
            )
            Error(message) -> #(
              Model(..model, errors: [message]),
              effect.none(),
            )
          }
      }
  }
}

fn open_drawing(model: Model, name: String) -> #(Model, Effect(Msg)) {
  // Flush the open drawing first so a switch right after an edit keeps it.
  let drawings = case is_pixel_drawing(model) {
    True -> model.drawings
    False -> data.update_drawing(model.drawings, model.current, model.source)
  }
  let reset_selection = leave_pixel(model)
  case data.source_of(drawings, name) {
    Error(_) -> #(Model(..model, drawings: drawings), effect.none())
    Ok(source) -> {
      data.save_current(name)
      let model = Model(..model, drawings: drawings, current: name)
      // Evaluate now so a non-parsing drawing shows its code + error and
      // clears the canvas in the same update.
      let #(model, run_effect) = apply_source(model, source, True)
      #(
        model,
        effect.batch([
          reset_selection,
          editor.mount(source, SetCode),
          run_effect,
        ]),
      )
    }
  }
}

fn create_drawing(model: Model) -> #(Model, Effect(Msg)) {
  let name = string.trim(data.prompt_drawing_name())
  case name {
    "" -> #(model, effect.none())
    name ->
      case data.source_of(model.drawings, name) {
        // Name already used: open that drawing instead of duplicating.
        Ok(_) -> open_drawing(model, name)
        Error(_) -> {
          let reset_selection = leave_pixel(model)
          let drawings = data.add_drawing(model.drawings, name, default_code)
          let model = Model(..model, drawings: drawings, current: name)
          let #(model, run_effect) = apply_source(model, default_code, True)
          #(
            model,
            effect.batch([
              reset_selection,
              editor.mount(default_code, SetCode),
              run_effect,
            ]),
          )
        }
      }
  }
}

// ── View ──────────────────────────────────────────────────────────────────
//
// Two side-by-side panes: the code editor on the left and its rendered output on
// the right. The code column can be hidden to expand the right pane.

pub fn view(model: Model) -> Element(Msg) {
  let app_class = case model.code_open {
    True -> "app"
    False -> "app code-hidden"
  }
  // The code column still exists even when hidden (CSS collapses it) so the
  // mounted CodeMirror editor keeps its state across show/hide.
  html.div([attr.class(app_class)], [
    html.div([attr.class("code-col")], [
      editor.view_panel(
        ToggleCode,
        view_drawing_select(model),
        element.fragment([view_error_popup(model), view_pixel_controls(model)]),
      ),
    ]),
    view_anim(model),
  ])
}

fn view_drawing_select(model: Model) -> Element(Msg) {
  let options =
    list.map(model.drawings, fn(d) {
      let #(name, _) = d
      html.option(
        [attr.value(name), attr.selected(name == model.current)],
        name,
      )
    })
  let pixel_options =
    list.map(pixel_program.options(), fn(option) {
      let #(value, name) = option
      html.option(
        [attr.value(value), attr.selected(value == model.current)],
        name,
      )
    })
  html.select(
    [
      attr.class("drawing-select"),
      attr.attribute("data-test-id", "drawing-select"),
      attr.value(model.current),
      event.on_change(SelectDrawing),
    ],
    list.append(options, [
      html.optgroup([attr.attribute("label", "Pixel art")], pixel_options),
      html.option([attr.value("")], "New drawing…"),
      html.option(
        [attr.value("pixel:"), attr.selected(model.current == "pixel:")],
        "New pixel drawing…",
      ),
    ]),
  )
}

fn view_pixel_controls(model: Model) -> Element(Msg) {
  case is_pixel_drawing(model) {
    False -> element.none()
    True -> {
      let is_new = model.current == "pixel:"
      let status = case
        is_new,
        model.source == pixel_program.source(model.current)
      {
        True, _ -> "New pixel drawing"
        False, True -> "Saved to Pixel Reveal"
        False, False -> "Unsaved changes"
      }
      html.div([attr.class("pixel-code-tools")], [
        html.div([attr.class("pixel-code-actions")], [
          html.button(
            [attr.class("icon-btn"), event.on_click(SavePixelDrawing(False))],
            [html.text("Save to game")],
          ),
          case is_new {
            True -> element.none()
            False ->
              html.button(
                [attr.class("icon-btn"), event.on_click(SavePixelDrawing(True))],
                [html.text("Save as new")],
              )
          },
          html.a([attr.href(pixel_program.paint_url(model.current))], [
            html.text("Paint on grid"),
          ]),
        ]),
        html.p([attr.attribute("role", "status")], [html.text(status)]),
      ])
    }
  }
}

fn view_error_popup(model: Model) -> Element(Msg) {
  case model.errors {
    [] -> element.none()
    errs ->
      html.div([attr.class("error-popup")], [
        html.div([attr.class("error-popup-title")], [html.text("error")]),
        html.ul(
          [attr.class("error-popup-list")],
          list.map(errs, fn(msg) {
            html.li([attr.class("error-popup-item")], [html.text(msg)])
          }),
        ),
      ])
  }
}

fn view_anim(model: Model) -> Element(Msg) {
  html.div([attr.class("canvas-area")], [
    view_reveal_code(model),
    html.a([attr.class("pixel-reveal-link"), attr.href("?")], [
      html.text("Pixel Reveal ↗"),
    ]),
    html.canvas([attr.id("animation-canvas"), attr.class("canvas")]),
    case is_pixel_drawing(model) {
      True -> element.none()
      False -> view_sliders(model)
    },
  ])
}

fn view_sliders(model: Model) -> Element(Msg) {
  html.div([attr.class("playback-controls")], [
    html.label([], [
      html.text("Shape"),
      html.input([
        attr.type_("range"),
        attr.min("0"),
        attr.max("100"),
        attr.step("1"),
        attr.value(int.to_string(model.shape_slider)),
        attr.attribute("data-test-id", "shape-slider"),
        event.on_input(fn(v) {
          case int.parse(v) {
            Ok(n) -> SetShapeSlider(n)
            Error(_) -> SetShapeSlider(model.shape_slider)
          }
        }),
      ]),
    ]),
    html.label([], [
      html.text("Speed"),
      html.input([
        attr.type_("range"),
        attr.min("-2"),
        attr.max("2"),
        attr.step("0.1"),
        attr.value(float.to_string(model.speed)),
        attr.attribute("data-test-id", "speed-slider"),
        event.on_input(fn(v) {
          case parse_speed(v) {
            Ok(rate) -> SetSpeed(rate)
            Error(_) -> SetSpeed(model.speed)
          }
        }),
      ]),
    ]),
  ])
}

/// Gleam's float.parse rejects whole numbers like "-2" and "2" (no decimal
/// point). Range inputs and Gradescope both emit those at the slider ends.
fn parse_speed(v: String) -> Result(Float, Nil) {
  case float.parse(v) {
    Ok(rate) -> Ok(rate)
    Error(_) ->
      case int.parse(v) {
        Ok(n) -> Ok(int.to_float(n))
        Error(_) -> Error(Nil)
      }
  }
}

/// Convert paths and push them to the canvas, restarting playback from the start.
fn animate_paths(paths: List(Path), speed: Float) -> Effect(Msg) {
  effect.from(fn(_dispatch) {
    render.set_drawing(render_paths(paths))
    render.reset_clock()
    render.set_speed(speed)
  })
}

/// Replace the drawing without resetting the clock (e.g. shape slider drag).
fn update_drawing(paths: List(Path)) -> Effect(Msg) {
  effect.from(fn(_dispatch) { render.set_drawing(render_paths(paths)) })
}

/// Clear the canvas and pause so a broken program does not keep animating.
fn stop_animation() -> Effect(Msg) {
  effect.from(fn(_dispatch) {
    render.set_drawing([])
    render.reset_clock()
    render.set_speed(0.0)
  })
}

fn render_paths(paths: List(Path)) {
  list.map(paths, fn(path) { render.render_path(path, "white") })
}

// The button that brings the code column back, overlaid on the top-left of the
// right pane. Nothing is rendered while the column is already showing (its own
// header holds the button that hides it).
fn view_reveal_code(model: Model) -> Element(Msg) {
  case model.code_open {
    True -> element.none()
    False ->
      html.button(
        [
          attr.class("icon-btn reveal-code"),
          attr.attribute("title", "Show code"),
          event.on_click(ToggleCode),
        ],
        [html.text("⟩")],
      )
  }
}

// ── Main ───────────────────────────────────────────────────────────────────────

pub fn main() -> Nil {
  case start_pixel_reveal() {
    True -> Nil
    False -> {
      case start_pixel_editor(data.load_library, data.save_current) {
        True -> Nil
        False -> {
          let app = lustre.application(init, update, view)
          let assert Ok(_) = lustre.start(app, "#app", Nil)
          Nil
        }
      }
    }
  }
}

@external(javascript, "./pixel_reveal.mjs", "startPixelReveal")
fn start_pixel_reveal() -> Bool

@external(javascript, "./pixel_editor.mjs", "startPixelEditor")
fn start_pixel_editor(
  load_drawings: fn() -> List(#(String, String)),
  save_current: fn(String) -> Nil,
) -> Bool
