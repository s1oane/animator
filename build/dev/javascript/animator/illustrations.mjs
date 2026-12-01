//# sourceMappingURL=illustrations.mjs.map
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import { Ok, List$Empty$const as $List$Empty$const, CustomType as $CustomType } from "./gleam.mjs";
import { loadIllustrations as load_illustrations } from "./illustrations_ffi.mjs";
import * as $pixels from "./pixels.mjs";
import { Pixel } from "./pixels.mjs";
import * as $render from "./render.mjs";

export class Illustration extends $CustomType {
  constructor(name, aliases, pixels, cols, rows) {
    super();
    this.name = name;
    this.aliases = aliases;
    this.pixels = pixels;
    this.cols = cols;
    this.rows = rows;
  }
}
export const Illustration$Illustration = (name, aliases, pixels, cols, rows) =>
  new Illustration(name, aliases, pixels, cols, rows);
export const Illustration$isIllustration = (value) =>
  value instanceof Illustration;
export const Illustration$Illustration$name = (value) => value.name;
export const Illustration$Illustration$0 = (value) => value.name;
export const Illustration$Illustration$aliases = (value) => value.aliases;
export const Illustration$Illustration$1 = (value) => value.aliases;
export const Illustration$Illustration$pixels = (value) => value.pixels;
export const Illustration$Illustration$2 = (value) => value.pixels;
export const Illustration$Illustration$cols = (value) => value.cols;
export const Illustration$Illustration$3 = (value) => value.cols;
export const Illustration$Illustration$rows = (value) => value.rows;
export const Illustration$Illustration$4 = (value) => value.rows;

export function all() {
  return load_illustrations(
    (var0, var1, var2, var3, var4) => {
      return new Illustration(var0, var1, var2, var3, var4);
    },
    (var0, var1, var2) => { return new Pixel(var0, var1, var2); },
  );
}

export function logo() {
  let $ = $list.find(all(), (art) => { return art.name === "Star"; });
  if ($ instanceof Ok) {
    let art = $[0];
    return $pixels.still(art.pixels, art.cols, art.rows, 0.0, 0.0, 40.0);
  } else {
    return $List$Empty$const;
  }
}
