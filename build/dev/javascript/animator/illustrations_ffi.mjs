import { toList } from "./gleam.mjs";
import { illustrations } from "./pixel_art.mjs";

export function loadIllustrations(makeIllustration, makePixel) {
  return toList(illustrations.map(({ name, aliases, grid }) => {
    const cells = grid.flatMap((row, y) =>
      row.flatMap((color, x) => color ? [makePixel(x, y, color)] : [])
    );
    return makeIllustration(name, toList(aliases), toList(cells), grid[0].length, grid.length);
  }));
}
