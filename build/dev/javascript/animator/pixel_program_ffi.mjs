import { Result$Error, Result$Ok, toList } from "./gleam.mjs";
import { illustrationPaths, gridSize, pixelColors } from "./pixel_art.mjs";
import { loadPixelLibrary, savePixelArt } from "./pixel_library.mjs";
import { resetClock, setDrawing } from "./canvas.mjs";

const prefix = "pixel:";
const shortSymbols = "abcdfghijklmnopqrstuvwxyz"; // e is reserved for empty cells.

function idOf(value) {
  return value.slice(prefix.length);
}

export function drawingOptions() {
  return toList(loadPixelLibrary().map(({ id, name }) => [prefix + id, name]));
}

export function selectedDrawing() {
  const query = new URLSearchParams(globalThis.location?.search);
  return query.has("pixel") ? prefix + query.get("pixel") : "";
}

export function selectDrawing(value) {
  const url = new URL(window.location.href);
  if (value.startsWith(prefix)) url.searchParams.set("pixel", idOf(value));
  else url.searchParams.delete("pixel");
  window.history.replaceState(null, "", url);
}

export function paintUrl(value) {
  return `?${new URLSearchParams({ mode: "animator", pixel: idOf(value), paint: "1" })}`;
}

export function drawingSource(value) {
  const art = loadPixelLibrary().find(({ id }) => id === idOf(value));
  if (typeof art?.source === "string") return art.source;

  const grid = art?.grid ?? Array.from({ length: gridSize }, () => Array(gridSize).fill(null));
  const symbols = new Map([[null, "e"]]);
  const colors = [];
  for (const color of new Set(art ? grid.flat() : pixelColors.slice(0, 3))) {
    if (color === null) continue;
    const symbol = shortSymbols[colors.length] ?? `c${colors.length + 1}`;
    symbols.set(color, symbol);
    const rgb = [1, 3, 5].map((index) => parseInt(color.slice(index, index + 2), 16));
    colors.push(`  let ${symbol} = rgb(${rgb.join(", ")}) // ${color}`);
  }

  return [
    `// Name: ${art?.name ?? ""}`,
    `// Alternate guesses: ${art?.aliases.join(", ") ?? ""}`,
    "// Use the color letters below, or e for an empty cell.",
    "fn draw(shape_slider: Int) -> List(List(Int)) {",
    "  let e = -1",
    ...colors,
    "  [",
    ...grid.map((row) => `    [${row.map((color) => symbols.get(color)).join(", ")}],`),
    "  ]",
    "}",
    "",
    "fn rgb(red: Int, green: Int, blue: Int) -> Int {",
    "  red * 65536 + green * 256 + blue",
    "}",
    "",
  ].join("\n");
}

function colorGrid(grid) {
  return Array.from(grid, (row) => Array.from(row, (color) =>
    color === -1 ? null : `#${color.toString(16).padStart(6, "0")}`
  ));
}

export function renderGrid(grid) {
  resetClock();
  setDrawing(illustrationPaths(colorGrid(grid)));
}

export function saveDrawing(value, source, grid, asCopy) {
  try {
    const name = source.match(/^\s*\/\/ Name:[ \t]*(.*)$/m)?.[1] ?? "";
    if (!name.trim()) return Result$Error("Enter a name in the // Name: comment.");
    const aliasList = source.match(/^\s*\/\/ Alternate guesses:[ \t]*(.*)$/m)?.[1] ?? "";
    const aliases = [...new Set(aliasList.split(",").map((alias) => alias.trim()).filter(Boolean))];
    const art = savePixelArt(asCopy ? "" : idOf(value), {
      name, aliases, grid: colorGrid(grid), source,
    });
    return Result$Ok(prefix + art.id);
  } catch (error) {
    return Result$Error(error.message);
  }
}
