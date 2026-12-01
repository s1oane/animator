import gleam/list
import pixels.{type Pixel, Pixel}
import render.{type RenderPath}

pub type Illustration {
  Illustration(
    name: String,
    aliases: List(String),
    pixels: List(Pixel),
    cols: Int,
    rows: Int,
  )
}

pub fn all() -> List(Illustration) {
  load_illustrations(Illustration, Pixel)
}

pub fn logo() -> List(RenderPath) {
  case list.find(all(), fn(art) { art.name == "Star" }) {
    Ok(art) -> pixels.still(art.pixels, art.cols, art.rows, 0.0, 0.0, 40.0)
    Error(_) -> []
  }
}

@external(javascript, "./illustrations_ffi.mjs", "loadIllustrations")
fn load_illustrations(
  illustration: fn(String, List(String), List(Pixel), Int, Int) -> Illustration,
  pixel: fn(Int, Int, String) -> Pixel,
) -> List(Illustration)
