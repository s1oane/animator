import {
  drawStill, finishDrawing, resetClock, setDrawing, setSpeed, stopDrawing,
} from "./canvas.mjs";
import { illustrationPaths, illustrations } from "./pixel_art.mjs";
import { loadPixelLibrary } from "./pixel_library.mjs";

const roundsPerGame = 5;
const revealDuration = 200; // Animator measures time in tenths of a second.
const maxStars = 5;

function shuffle(items) {
  const shuffled = [...items];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function normalize(guess) {
  return guess.toLowerCase().trim().replace(/[-\s]+/g, " ").trim();
}

function plural(name) {
  if (/[^aeiou\s]y$/.test(name)) return name.slice(0, -1) + "ies";
  if (/(?:s|x|z|ch|sh)$/.test(name)) return name + "es";
  return name + "s";
}

function matches(guess, illustration) {
  const answer = normalize(guess);
  return [illustration.name, ...illustration.aliases].some((alias) => {
    const name = normalize(alias);
    return answer === name || answer === plural(name);
  });
}

function starsFor(visible, total) {
  return Math.max(1, Math.ceil(maxStars * (total - visible) / total));
}

function starRating(stars) {
  const rating = document.createElement("span");
  rating.className = "pr-rating";
  rating.setAttribute("role", "img");
  rating.setAttribute("aria-label", `${stars} out of ${maxStars} stars`);

  const earned = document.createElement("span");
  earned.className = "pr-earned-stars";
  earned.textContent = "★".repeat(stars);
  earned.setAttribute("aria-hidden", "true");

  const empty = document.createElement("span");
  empty.textContent = "☆".repeat(maxStars - stars);
  empty.setAttribute("aria-hidden", "true");

  rating.append(earned, empty);
  return rating;
}

export function startPixelReveal() {
  if (new URLSearchParams(window.location.search).get("mode") !== "pixel-reveal") {
    return false;
  }

  document.title = "Pixel Reveal";
  document.body.classList.add("pixel-reveal");
  const app = document.getElementById("app");
  app.innerHTML = `
    <header class="pr-header">
      <div class="pr-brand"><span class="pr-mark" aria-hidden="true"></span> Pixel Reveal</div>
      <a class="pr-editor-link" href="?mode=animator">Animator editor <span aria-hidden="true">↗</span></a>
    </header>
    <main class="pr-main"></main>
  `;

  const main = app.querySelector("main");
  let deck = [];
  let results = [];

  function showTitle() {
    main.innerHTML = `
      <section class="pr-title pr-panel" aria-labelledby="pr-title">
        <div class="pr-intro">
          <h1 id="pr-title">Pixel<br><span>Reveal</span></h1>
          <p>Guess the picture as it appears, one pixel at a time. The sooner you guess, the more stars you earn.</p>
          <button class="pr-button pr-primary" data-play>Play game <span aria-hidden="true">▶</span></button>
          <div class="pr-rules"><span>5 rounds</span><span>Up to 5 stars per round</span></div>
        </div>
        <div class="pr-preview pr-grid">
          <canvas role="img" aria-label="A gold pixel-art star"></canvas>
          <span class="pr-spark pr-spark-one" aria-hidden="true"></span>
          <span class="pr-spark pr-spark-two" aria-hidden="true"></span>
          <span class="pr-spark pr-spark-three" aria-hidden="true"></span>
        </div>
      </section>
    `;
    const star = illustrations.find(({ name }) => name === "Star");
    drawStill(main.querySelector("canvas"), illustrationPaths(star.grid));
    main.querySelector("[data-play]").addEventListener("click", play);
  }

  function play() {
    deck = shuffle(loadPixelLibrary()).slice(0, roundsPerGame);
    results = [];
    showRound();
  }

  function showRound() {
    const number = results.length + 1;
    const illustration = deck[number - 1];
    const paths = illustrationPaths(illustration.grid, shuffle, revealDuration);
    let visible = 0;
    let resolved = false;

    main.innerHTML = `
      <section class="pr-game" aria-label="Guess the illustration">
        <div class="pr-stats">
          <div class="pr-stat"><span>Round</span><strong>${number} <small>/ ${roundsPerGame}</small></strong></div>
          <h1 class="pr-sr-only">Round ${number} of ${roundsPerGame}</h1>
        </div>
        <div class="pr-panel pr-game-panel">
          <div class="pr-board pr-grid">
            <canvas id="animation-canvas" role="img" aria-label="Mystery pixel art"></canvas>
          </div>
          <div class="pr-progress-label">
            <label for="pr-progress">Pixels revealed</label><span data-percent>0%</span>
          </div>
          <progress id="pr-progress" class="pr-progress" value="0" max="${paths.length}"></progress>
          <form class="pr-guess">
            <label class="pr-sr-only" for="pr-guess">Your guess</label>
            <input id="pr-guess" name="guess" placeholder="Type your guess…" autocomplete="off" maxlength="80" required>
            <button class="pr-button pr-primary" type="submit">Guess</button>
          </form>
          <div class="pr-round-end">
            <p class="pr-feedback" role="status" aria-atomic="true"></p>
            <button class="pr-button pr-quiet pr-skip" type="button">Skip round <span aria-hidden="true">↗</span></button>
            <button class="pr-button pr-primary pr-next" type="button" hidden>${number === roundsPerGame ? "See results" : "Next round"} <span aria-hidden="true">→</span></button>
          </div>
        </div>
      </section>
    `;

    const canvas = main.querySelector("canvas");
    const percent = main.querySelector("[data-percent]");
    const progress = main.querySelector("progress");
    const form = main.querySelector("form");
    const input = form.querySelector("input");
    const feedback = main.querySelector(".pr-feedback");
    const skip = main.querySelector(".pr-skip");
    const next = main.querySelector(".pr-next");

    function updateProgress(count) {
      visible = count;
      progress.value = count;
      percent.textContent = `${Math.floor(100 * count / paths.length)}%`;
    }

    function resolveRound(skipped) {
      if (resolved) return;
      resolved = true;
      const stars = skipped ? 0 : starsFor(visible, paths.length);
      results.push({ illustration, stars, skipped });
      finishDrawing();
      updateProgress(paths.length);
      canvas.setAttribute("aria-label", `Pixel art of a ${illustration.name.toLowerCase()}`);
      feedback.dataset.state = skipped ? "skipped" : "correct";
      const answer = document.createElement("strong");
      answer.textContent = illustration.name;
      feedback.replaceChildren(
        skipped ? "Skipped • " : "Correct! • ",
        answer,
        " ",
        starRating(stars),
      );
      input.disabled = true;
      form.querySelector("button").disabled = true;
      skip.hidden = true;
      next.hidden = false;
      next.focus({ preventScroll: true });
    }

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (resolved || !normalize(input.value)) return;
      if (matches(input.value, illustration)) {
        resolveRound(false);
      } else {
        feedback.dataset.state = "wrong";
        feedback.textContent = "Try again!";
        input.select();
        input.focus({ preventScroll: true });
      }
    });

    skip.addEventListener("click", () => resolveRound(true));
    next.addEventListener("click", () => {
      if (results.length === roundsPerGame) showResults();
      else showRound();
    });

    resetClock();
    setSpeed(1);
    setDrawing(paths, (count) => {
      if (!resolved && count !== visible) updateProgress(count);
    });
    if (window.matchMedia("(pointer: fine)").matches) {
      input.focus({ preventScroll: true });
    } else {
      main.querySelector("h1").tabIndex = -1;
      main.querySelector("h1").focus({ preventScroll: true });
    }
  }

  function showResults() {
    stopDrawing();
    main.innerHTML = `
      <section class="pr-panel pr-results" aria-labelledby="pr-results-title">
        <h1 id="pr-results-title" tabindex="-1">Game complete!</h1>
        <p class="pr-total">
          <strong data-final-rating></strong>
        </p>
        <ol class="pr-gallery"></ol>
        <button class="pr-button pr-primary" data-play>Play again <span aria-hidden="true">↻</span></button>
      </section>
    `;

    const totalStars = results.reduce((total, round) => total + round.stars, 0);
    main.querySelector("[data-final-rating]").append(starRating(Math.ceil(totalStars / roundsPerGame)));

    const gallery = main.querySelector(".pr-gallery");
    for (const { illustration, stars, skipped } of results) {
      const tile = document.createElement("li");
      tile.innerHTML = `
        <div class="pr-thumb pr-grid"><canvas aria-hidden="true"></canvas></div>
        <strong></strong><div class="pr-tile-rating"></div>
      `;
      tile.querySelector("strong").textContent = illustration.name;
      const rating = tile.querySelector(".pr-tile-rating");
      rating.append(starRating(stars));
      if (skipped) {
        const label = document.createElement("span");
        label.textContent = "Skipped";
        rating.append(label);
      }
      gallery.append(tile);
      drawStill(tile.querySelector("canvas"), illustrationPaths(illustration.grid));
    }

    main.querySelector("h1").focus({ preventScroll: true });
    main.querySelector("[data-play]").addEventListener("click", play);
  }

  showTitle();
  return true;
}
