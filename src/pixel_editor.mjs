import { drawStill } from "./canvas.mjs";
import { gridSize, illustrationPaths, pixelColors } from "./pixel_art.mjs";
import { loadPixelLibrary, savePixelArt } from "./pixel_library.mjs";

const prefix = "pixel:";

function editorUrl(id) {
  const query = new URLSearchParams({ mode: "animator" });
  if (id !== undefined) {
    query.set("pixel", id);
    query.set("paint", "1");
  }
  return `?${query}`;
}

export function startPixelEditor(loadDrawings, saveCurrent) {
  const query = new URLSearchParams(window.location.search);
  if (!query.has("pixel") || query.get("paint") !== "1") return false;

  const drawings = Array.from(loadDrawings());
  const original = loadPixelLibrary().find(({ id }) => id === query.get("pixel"));
  let id = original?.id ?? "";
  const grid = Array.from({ length: gridSize }, (_, y) =>
    original ? [...original.grid[y]] : Array(gridSize).fill(null)
  );

  document.title = "Pixel art editor · Animator";
  document.body.classList.add("pixel-reveal");
  const app = document.getElementById("app");
  app.innerHTML = `
    <header class="pr-header">
      <div class="pr-brand"><span class="pr-mark" aria-hidden="true"></span> Animator</div>
      <div class="pe-links">
        <a class="pr-editor-link" data-code-editor>Edit code</a>
        <a class="pr-editor-link" href="?mode=pixel-reveal">Pixel Reveal <span aria-hidden="true">↗</span></a>
      </div>
    </header>
    <main class="pe-main">
      <section class="pr-panel pe-panel" aria-labelledby="pe-title">
        <div class="pe-tools">
          <h1 id="pe-title">Pixel art editor</h1>
          <label class="pe-field">Drawing <select data-drawing></select></label>
          <form class="pe-form">
            <label class="pe-field">Name <input name="name" maxlength="80" required></label>
            <label class="pe-field">Also accept <input name="aliases" maxlength="300" placeholder="Alternate guesses, separated by commas"></label>
            <fieldset class="pe-colors">
              <legend>Paint color</legend>
              <div class="pe-palette"></div>
              <div class="pe-controls">
                <label>Custom <input type="color" aria-label="Custom paint color"></label>
                <button class="pr-button pr-quiet" type="button" data-eraser aria-pressed="false">Eraser</button>
              </div>
            </fieldset>
            <div class="pe-actions">
              <button class="pr-button pr-primary" type="submit" value="save">Save drawing</button>
              <button class="pr-button pr-quiet" type="submit" value="copy" data-copy>Save as new</button>
            </div>
            <p class="pr-feedback" role="status"></p>
          </form>
        </div>
        <div class="pe-workspace">
          <div class="pe-board pr-grid">
            <canvas aria-hidden="true"></canvas>
            <div class="pe-grid" role="group" aria-label="16 by 16 pixel grid"></div>
          </div>
          <p class="pe-caption">16 × 16 pixels · Click or drag to paint</p>
        </div>
      </section>
    </main>
  `;

  const select = app.querySelector("[data-drawing]");
  const codeEditor = app.querySelector("[data-code-editor]");
  const form = app.querySelector("form");
  const name = form.elements.namedItem("name");
  const aliases = form.elements.namedItem("aliases");
  const feedback = app.querySelector("[role=status]");
  const copy = app.querySelector("[data-copy]");
  const palette = app.querySelector(".pe-palette");
  const eraser = app.querySelector("[data-eraser]");
  const picker = app.querySelector('input[type="color"]');
  const board = app.querySelector(".pe-grid");
  const canvas = app.querySelector("canvas");

  name.value = original?.name ?? "";
  aliases.value = original?.aliases.join(", ") ?? "";
  copy.hidden = !id;

  function populateDrawings() {
    const paths = document.createElement("optgroup");
    paths.label = "Path drawings";
    for (const [drawingName] of drawings) {
      paths.append(new Option(drawingName, `path:${drawingName}`));
    }
    const pixels = document.createElement("optgroup");
    pixels.label = "Pixel art";
    for (const entry of loadPixelLibrary()) {
      pixels.append(new Option(entry.name, prefix + entry.id));
    }
    select.replaceChildren(paths, pixels, new Option("New pixel drawing…", prefix));
    select.value = prefix + id;
    codeEditor.href = `?${new URLSearchParams({ mode: "animator", pixel: id })}`;
  }
  populateDrawings();

  select.addEventListener("change", () => {
    if (select.value.startsWith(prefix)) {
      window.location.assign(editorUrl(select.value.slice(prefix.length)));
    } else {
      saveCurrent(select.value.slice("path:".length));
      window.location.assign(editorUrl());
    }
  });

  let color = pixelColors[0];
  const swatches = new Map();
  for (const value of pixelColors) {
    const swatch = document.createElement("button");
    swatch.type = "button";
    swatch.style.backgroundColor = value;
    swatch.setAttribute("aria-label", `Paint color ${value}`);
    swatch.addEventListener("click", () => chooseColor(value));
    swatches.set(value, swatch);
    palette.append(swatch);
  }

  function chooseColor(value) {
    color = value;
    if (value) picker.value = value;
    for (const [hex, swatch] of swatches) {
      swatch.setAttribute("aria-pressed", String(hex === value));
    }
    eraser.setAttribute("aria-pressed", String(value === null));
  }
  chooseColor(color);
  picker.addEventListener("input", () => chooseColor(picker.value));
  eraser.addEventListener("click", () => chooseColor(color === null ? picker.value : null));

  function draw() {
    drawStill(canvas, illustrationPaths(grid));
  }

  function labelCell(cell, x, y) {
    cell.setAttribute("aria-label", `Row ${y + 1}, column ${x + 1}: ${grid[y][x] ?? "empty"}`);
  }

  const cells = grid.flatMap((row, y) => row.map((_, x) => {
    const cell = document.createElement("button");
    cell.type = "button";
    cell.tabIndex = -1;
    labelCell(cell, x, y);
    board.append(cell);
    return cell;
  }));
  let activeCell = 0;
  cells[activeCell].tabIndex = 0;

  function focusCell(index) {
    cells[activeCell].tabIndex = -1;
    activeCell = index;
    cells[activeCell].tabIndex = 0;
    cells[activeCell].focus({ preventScroll: true });
  }

  function paint(x, y) {
    if (grid[y][x] === color) return;
    grid[y][x] = color;
    labelCell(cells[y * gridSize + x], x, y);
  }

  function markEdited() {
    feedback.dataset.state = "";
    feedback.textContent = "Unsaved changes";
  }

  board.addEventListener("click", (event) => {
    if (event.detail !== 0) return;
    const index = cells.indexOf(event.target);
    if (index === -1) return;
    if (index !== activeCell) focusCell(index);
    paint(activeCell % gridSize, Math.floor(activeCell / gridSize));
    draw();
    markEdited();
  });

  board.addEventListener("keydown", (event) => {
    const steps = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    const step = steps[event.key];
    if (!Array.isArray(step)) return;
    event.preventDefault();
    const x = activeCell % gridSize + step[0];
    const y = Math.floor(activeCell / gridSize) + step[1];
    if (x >= 0 && x < gridSize && y >= 0 && y < gridSize) focusCell(y * gridSize + x);
  });

  let pointer = null;
  let lastCell = null;
  function paintAt(event) {
    const bounds = board.getBoundingClientRect();
    const x = Math.floor((event.clientX - bounds.left) * gridSize / bounds.width);
    const y = Math.floor((event.clientY - bounds.top) * gridSize / bounds.height);
    if (x < 0 || x >= gridSize || y < 0 || y >= gridSize) {
      lastCell = null;
      return;
    }
    if (lastCell?.x === x && lastCell.y === y) return;

    const from = lastCell ?? { x, y };
    const steps = Math.max(Math.abs(x - from.x), Math.abs(y - from.y), 1);
    for (let i = 1; i <= steps; i++) {
      paint(
        Math.round(from.x + (x - from.x) * i / steps),
        Math.round(from.y + (y - from.y) * i / steps),
      );
    }
    if (!lastCell) focusCell(y * gridSize + x);
    lastCell = { x, y };
    draw();
    markEdited();
  }

  board.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || pointer !== null) return;
    event.preventDefault();
    pointer = event.pointerId;
    board.setPointerCapture(pointer);
    paintAt(event);
  });
  board.addEventListener("pointermove", (event) => {
    if (event.pointerId === pointer) paintAt(event);
  });
  board.addEventListener("lostpointercapture", (event) => {
    if (event.pointerId !== pointer) return;
    pointer = null;
    lastCell = null;
  });

  name.addEventListener("input", markEdited);
  aliases.addEventListener("input", markEdited);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    try {
      const alternativeNames = [...new Set(aliases.value.split(",").map((value) => value.trim()).filter(Boolean))];
      const saved = savePixelArt(event.submitter?.value === "copy" ? "" : id, {
        name: name.value,
        aliases: alternativeNames,
        grid,
      });
      id = saved.id;
      name.value = saved.name;
      aliases.value = saved.aliases.join(", ");
      history.replaceState(null, "", editorUrl(id));
      populateDrawings();
      copy.hidden = false;
      feedback.dataset.state = "correct";
      feedback.textContent = "Saved to the Pixel Reveal game.";
    } catch (error) {
      feedback.dataset.state = "wrong";
      feedback.textContent = error.message;
    }
  });

  draw();
  new ResizeObserver(draw).observe(canvas);
  return true;
}
