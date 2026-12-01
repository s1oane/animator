//# sourceMappingURL=game.mjs.map
import * as $int from "../gleam_stdlib/gleam/int.mjs";
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import * as $string from "../gleam_stdlib/gleam/string.mjs";
import {
  Empty as $Empty,
  List$Empty$const as $List$Empty$const,
  prepend as listPrepend,
  CustomType as $CustomType,
  divideInt,
} from "./gleam.mjs";
import * as $illustrations from "./illustrations.mjs";
import * as $pixels from "./pixels.mjs";
import * as $render from "./render.mjs";

export class Quiet extends $CustomType {}
export const Feedback$Quiet$const = new Quiet();
export const Feedback$Quiet = () => Feedback$Quiet$const;
export const Feedback$isQuiet = (value) => value instanceof Quiet;

export class Wrong extends $CustomType {
  constructor(guess) {
    super();
    this.guess = guess;
  }
}
export const Feedback$Wrong = (guess) => new Wrong(guess);
export const Feedback$isWrong = (value) => value instanceof Wrong;
export const Feedback$Wrong$guess = (value) => value.guess;
export const Feedback$Wrong$0 = (value) => value.guess;

export class Correct extends $CustomType {
  constructor(name, points) {
    super();
    this.name = name;
    this.points = points;
  }
}
export const Feedback$Correct = (name, points) => new Correct(name, points);
export const Feedback$isCorrect = (value) => value instanceof Correct;
export const Feedback$Correct$name = (value) => value.name;
export const Feedback$Correct$0 = (value) => value.name;
export const Feedback$Correct$points = (value) => value.points;
export const Feedback$Correct$1 = (value) => value.points;

export class Passed extends $CustomType {
  constructor(name) {
    super();
    this.name = name;
  }
}
export const Feedback$Passed = (name) => new Passed(name);
export const Feedback$isPassed = (value) => value instanceof Passed;
export const Feedback$Passed$name = (value) => value.name;
export const Feedback$Passed$0 = (value) => value.name;

export class Round extends $CustomType {
  constructor(art, starts, total, revealed, guess, feedback, done, points) {
    super();
    this.art = art;
    this.starts = starts;
    this.total = total;
    this.revealed = revealed;
    this.guess = guess;
    this.feedback = feedback;
    this.done = done;
    this.points = points;
  }
}
export const Round$Round = (art, starts, total, revealed, guess, feedback, done, points) =>
  new Round(art, starts, total, revealed, guess, feedback, done, points);
export const Round$isRound = (value) => value instanceof Round;
export const Round$Round$art = (value) => value.art;
export const Round$Round$0 = (value) => value.art;
export const Round$Round$starts = (value) => value.starts;
export const Round$Round$1 = (value) => value.starts;
export const Round$Round$total = (value) => value.total;
export const Round$Round$2 = (value) => value.total;
export const Round$Round$revealed = (value) => value.revealed;
export const Round$Round$3 = (value) => value.revealed;
export const Round$Round$guess = (value) => value.guess;
export const Round$Round$4 = (value) => value.guess;
export const Round$Round$feedback = (value) => value.feedback;
export const Round$Round$5 = (value) => value.feedback;
export const Round$Round$done = (value) => value.done;
export const Round$Round$6 = (value) => value.done;
export const Round$Round$points = (value) => value.points;
export const Round$Round$7 = (value) => value.points;

export class Summary extends $CustomType {
  constructor(name, points, skipped) {
    super();
    this.name = name;
    this.points = points;
    this.skipped = skipped;
  }
}
export const Summary$Summary = (name, points, skipped) =>
  new Summary(name, points, skipped);
export const Summary$isSummary = (value) => value instanceof Summary;
export const Summary$Summary$name = (value) => value.name;
export const Summary$Summary$0 = (value) => value.name;
export const Summary$Summary$points = (value) => value.points;
export const Summary$Summary$1 = (value) => value.points;
export const Summary$Summary$skipped = (value) => value.skipped;
export const Summary$Summary$2 = (value) => value.skipped;

export class Title extends $CustomType {}
export const Phase$Title$const = new Title();
export const Phase$Title = () => Phase$Title$const;
export const Phase$isTitle = (value) => value instanceof Title;

export class Playing extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Phase$Playing = ($0) => new Playing($0);
export const Phase$isPlaying = (value) => value instanceof Playing;
export const Phase$Playing$0 = (value) => value[0];

export class Results extends $CustomType {}
export const Phase$Results$const = new Results();
export const Phase$Results = () => Phase$Results$const;
export const Phase$isResults = (value) => value instanceof Results;

export class Game extends $CustomType {
  constructor(phase, upcoming, round_number, score, history) {
    super();
    this.phase = phase;
    this.upcoming = upcoming;
    this.round_number = round_number;
    this.score = score;
    this.history = history;
  }
}
export const Game$Game = (phase, upcoming, round_number, score, history) =>
  new Game(phase, upcoming, round_number, score, history);
export const Game$isGame = (value) => value instanceof Game;
export const Game$Game$phase = (value) => value.phase;
export const Game$Game$0 = (value) => value.phase;
export const Game$Game$upcoming = (value) => value.upcoming;
export const Game$Game$1 = (value) => value.upcoming;
export const Game$Game$round_number = (value) => value.round_number;
export const Game$Game$2 = (value) => value.round_number;
export const Game$Game$score = (value) => value.score;
export const Game$Game$3 = (value) => value.score;
export const Game$Game$history = (value) => value.history;
export const Game$Game$4 = (value) => value.history;

export class Idle extends $CustomType {}
export const Directive$Idle$const = new Idle();
export const Directive$Idle = () => Directive$Idle$const;
export const Directive$isIdle = (value) => value instanceof Idle;

export class Show extends $CustomType {
  constructor(paths, starts, track) {
    super();
    this.paths = paths;
    this.starts = starts;
    this.track = track;
  }
}
export const Directive$Show = (paths, starts, track) =>
  new Show(paths, starts, track);
export const Directive$isShow = (value) => value instanceof Show;
export const Directive$Show$paths = (value) => value.paths;
export const Directive$Show$0 = (value) => value.paths;
export const Directive$Show$starts = (value) => value.starts;
export const Directive$Show$1 = (value) => value.starts;
export const Directive$Show$track = (value) => value.track;
export const Directive$Show$2 = (value) => value.track;

export class Finish extends $CustomType {}
export const Directive$Finish$const = new Finish();
export const Directive$Finish = () => Directive$Finish$const;
export const Directive$isFinish = (value) => value instanceof Finish;

export const round_count = 5;

export const points_per_round = 1000;

export function fresh() {
  return new Game(Phase$Title$const, $List$Empty$const, 0, 0, $List$Empty$const);
}

export function title() {
  return [fresh(), new Show($illustrations.logo(), $List$Empty$const, false)];
}

function new_round(art, starts) {
  let total = $list.length(starts);
  let revealed = $list.count(starts, (t) => { return t <= 0.0; });
  return new Round(
    art,
    starts,
    total,
    revealed,
    "",
    Feedback$Quiet$const,
    false,
    0,
  );
}

function reveal(art) {
  return $pixels.animate(art.pixels, art.cols, art.rows);
}

/**
 * Pick five different pictures and start the first one from a blank canvas.
 */
export function start() {
  let $ = (() => {
    let _pipe = $illustrations.all();
    let _pipe$1 = $list.shuffle(_pipe);
    return $list.take(_pipe$1, round_count);
  })();
  if ($ instanceof $Empty) {
    return [fresh(), Directive$Idle$const];
  } else {
    let first = $.head;
    let rest = $.tail;
    let $1 = reveal(first);
    let paths = $1[0];
    let starts = $1[1];
    return [
      new Game(
        new Playing(new_round(first, starts)),
        rest,
        1,
        0,
        $List$Empty$const,
      ),
      new Show(paths, starts, true),
    ];
  }
}

export function set_guess(game, text) {
  let $ = game.phase;
  if ($ instanceof Playing) {
    let round = $[0];
    if (!round.done) {
      return new Game(
        new Playing(
          new Round(
            round.art,
            round.starts,
            round.total,
            round.revealed,
            text,
            round.feedback,
            round.done,
            round.points,
          ),
        ),
        game.upcoming,
        game.round_number,
        game.score,
        game.history,
      );
    } else {
      return game;
    }
  } else {
    return game;
  }
}

/**
 * Remember how many pixels the clock has uncovered. The count never goes
 * backwards, so a late message from the previous picture can't shrink the bar.
 */
export function note_revealed(game, count) {
  let $ = game.phase;
  if ($ instanceof Playing) {
    let round = $[0];
    let _block;
    let _pipe = count;
    let _pipe$1 = $int.max(_pipe, round.revealed);
    _block = $int.min(_pipe$1, round.total);
    let count$1 = _block;
    return new Game(
      new Playing(
        new Round(
          round.art,
          round.starts,
          round.total,
          count$1,
          round.guess,
          round.feedback,
          round.done,
          round.points,
        ),
      ),
      game.upcoming,
      game.round_number,
      game.score,
      game.history,
    );
  } else {
    return game;
  }
}

/**
 * 1000 at the first pixel, falling in even steps to 100 when every pixel shows.
 */
export function points_for(revealed, total) {
  let total$1 = $int.max(total, 1);
  let _block;
  let _pipe = revealed;
  let _pipe$1 = $int.max(_pipe, 0);
  _block = $int.min(_pipe$1, total$1);
  let seen = _block;
  return 100 + (divideInt(900 * (total$1 - seen), total$1));
}

function award(game, round, skipped) {
  let _block;
  if (skipped) {
    _block = 0;
  } else {
    _block = points_for(round.revealed, round.total);
  }
  let points = _block;
  let _block$1;
  if (skipped) {
    _block$1 = new Passed(round.art.name);
  } else {
    _block$1 = new Correct(round.art.name, points);
  }
  let feedback = _block$1;
  let round$1 = new Round(
    round.art,
    round.starts,
    round.total,
    round.total,
    "",
    feedback,
    true,
    points,
  );
  return new Game(
    new Playing(round$1),
    game.upcoming,
    game.round_number,
    game.score + points,
    $list.append(
      game.history,
      listPrepend(
        new Summary(round$1.art.name, points, skipped),
        $List$Empty$const,
      ),
    ),
  );
}

function without_plural(guess) {
  let $ = $string.ends_with(guess, "s") && ($string.length(guess) > 3);
  if ($) {
    return $string.drop_end(guess, 1);
  } else {
    return guess;
  }
}

function drop_prefix(text, prefix) {
  let $ = $string.starts_with(text, prefix);
  if ($) {
    return $string.drop_start(text, $string.length(prefix));
  } else {
    return text;
  }
}

function strip_article(text) {
  let _pipe = drop_prefix(text, "the ");
  let _pipe$1 = drop_prefix(_pipe, "an ");
  return drop_prefix(_pipe$1, "a ");
}

function collapse_spaces(text) {
  let _pipe = text;
  let _pipe$1 = $string.split(_pipe, " ");
  let _pipe$2 = $list.filter(_pipe$1, (part) => { return part !== ""; });
  return $string.join(_pipe$2, " ");
}

function normalize(raw) {
  let _pipe = raw;
  let _pipe$1 = $string.lowercase(_pipe);
  let _pipe$2 = $string.to_graphemes(_pipe$1);
  let _pipe$3 = $list.map(
    _pipe$2,
    (ch) => {
      if (ch === "-") {
        return " ";
      } else if (ch === "_") {
        return " ";
      } else {
        return ch;
      }
    },
  );
  let _pipe$4 = $string.concat(_pipe$3);
  let _pipe$5 = collapse_spaces(_pipe$4);
  return strip_article(_pipe$5);
}

function accepts(art, guess) {
  let names = listPrepend(
    normalize(art.name),
    $list.map(art.aliases, normalize),
  );
  return $list.contains(names, guess) || $list.contains(
    names,
    without_plural(guess),
  );
}

export function submit(game) {
  let $ = game.phase;
  if ($ instanceof Playing) {
    let round = $[0];
    if (!round.done) {
      let $1 = normalize(round.guess);
      if ($1 === "") {
        return [game, Directive$Idle$const];
      } else {
        let guess = $1;
        let $2 = accepts(round.art, guess);
        if ($2) {
          return [award(game, round, false), Directive$Finish$const];
        } else {
          return [
            new Game(
              new Playing(
                new Round(
                  round.art,
                  round.starts,
                  round.total,
                  round.revealed,
                  "",
                  new Wrong($string.trim(round.guess)),
                  round.done,
                  round.points,
                ),
              ),
              game.upcoming,
              game.round_number,
              game.score,
              game.history,
            ),
            Directive$Idle$const,
          ];
        }
      }
    } else {
      return [game, Directive$Idle$const];
    }
  } else {
    return [game, Directive$Idle$const];
  }
}

export function skip(game) {
  let $ = game.phase;
  if ($ instanceof Playing) {
    let round = $[0];
    if (!round.done) {
      return [award(game, round, true), Directive$Finish$const];
    } else {
      return [game, Directive$Idle$const];
    }
  } else {
    return [game, Directive$Idle$const];
  }
}

export function advance(game) {
  let $ = game.phase;
  if ($ instanceof Playing) {
    let round = $[0];
    if (round.done) {
      let $1 = game.upcoming;
      if ($1 instanceof $Empty) {
        return [
          new Game(
            Phase$Results$const,
            $List$Empty$const,
            game.round_number,
            game.score,
            game.history,
          ),
          new Show($illustrations.logo(), $List$Empty$const, false),
        ];
      } else {
        let next = $1.head;
        let rest = $1.tail;
        let $2 = reveal(next);
        let paths = $2[0];
        let starts = $2[1];
        return [
          new Game(
            new Playing(new_round(next, starts)),
            rest,
            game.round_number + 1,
            game.score,
            game.history,
          ),
          new Show(paths, starts, true),
        ];
      }
    } else {
      return [game, Directive$Idle$const];
    }
  } else {
    return [game, Directive$Idle$const];
  }
}
