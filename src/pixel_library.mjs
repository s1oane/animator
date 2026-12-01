import { gridSize, illustrations } from "./pixel_art.mjs";

const storageKey = "animator.pixel-art-library";
const originals = illustrations.map((art) => ({
  ...art,
  id: art.name.toLowerCase().replaceAll(" ", "-"),
}));

function validGrid(grid) {
  return Array.isArray(grid) && grid.length === gridSize &&
    grid.every((row) => Array.isArray(row) && row.length === gridSize &&
      row.every((cell) => cell === null ||
        (typeof cell === "string" && /^#[0-9a-f]{6}$/i.test(cell)))) &&
    grid.some((row) => row.some(Boolean));
}

function savedDrawings() {
  const stored = JSON.parse(globalThis.localStorage?.getItem(storageKey) ?? "[]");
  if (!Array.isArray(stored)) return [];
  return stored.filter((art) => typeof art?.id === "string" &&
    typeof art.name === "string" && art.name.trim() &&
    Array.isArray(art.aliases) && art.aliases.every((alias) => typeof alias === "string") &&
    validGrid(art.grid));
}

function mergeLibrary(saved) {
  const library = new Map(originals.map((art) => [art.id, art]));
  for (const art of saved) library.set(art.id, art);
  return [...library.values()];
}

export function loadPixelLibrary() {
  try {
    return mergeLibrary(savedDrawings());
  } catch {
    return originals;
  }
}

export function savePixelArt(id, { name, aliases, grid, source }) {
  name = name.trim().replace(/\s+/g, " ");
  if (!name) throw new Error("Enter a drawing name.");
  if (!validGrid(grid)) throw new Error("Paint at least one pixel before saving.");

  const saved = savedDrawings();
  const key = name.toLowerCase();
  if (mergeLibrary(saved).some((art) => art.id !== id && art.name.toLowerCase() === key)) {
    throw new Error("That name is already in use. Choose another name.");
  }

  // Keep the ID stable when a drawing is renamed. Names may be reused later.
  if (!id) {
    const taken = new Set(saved.map((art) => art.id));
    let number = saved.length + 1;
    while (taken.has(`custom-${number}`)) number++;
    id = `custom-${number}`;
  }

  const entry = { id, name, aliases, grid, source };
  globalThis.localStorage.setItem(storageKey, JSON.stringify([
    ...saved.filter((art) => art.id !== id), entry,
  ]));
  return entry;
}
