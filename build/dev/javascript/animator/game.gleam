//// Pixel Reveal: five rounds of naming a picture while it draws itself.
////
//// Scoring uses how many pixels are already visible. A guess at the first
//// pixel is worth 1000; a correct guess after the last pixel is worth 100.
//// Skipping is worth nothing. Nothing here draws — it only decides the round
//// and which paths to hand to the existing animator.

import gleam/int
import gleam/list
import gleam/string
import illustrations.{type Illustration}
import pixels
import render.{type RenderPath}

pub const round_count = 5

pub const points_per_round = 1000

pub type Feedback {
  Quiet
  Wrong(guess: String)
  Correct(name: String, points: Int)
  Passed(name: String)
}

pub type Round {
  Round(
    art: Illustration,
    starts: List(Float),
    total: Int,
    revealed: Int,
    guess: String,
    feedback: Feedback,
    done: Bool,
    points: Int,
  )
}

pub type Summary {
  Summary(name: String, points: Int, skipped: Bool)
}

pub type Phase {
  Title
  Playing(Round)
  Results
}

pub type Game {
  Game(
    phase: Phase,
    upcoming: List(Illustration),
    round_number: Int,
    score: Int,
    history: List(Summary),
  )
}

/// What the page should do to the canvas after a transition.
pub type Directive {
  Idle
  Show(paths: List(RenderPath), starts: List(Float), track: Bool)
  Finish
}

pub fn fresh() -> Game {
  Game(phase: Title, upcoming: [], round_number: 0, score: 0, history: [])
}

pub fn title() -> #(Game, Directive) {
  #(fresh(), Show(illustrations.logo(), [], False))
}

/// Pick five different pictures and start the first one from a blank canvas.
pub fn start() -> #(Game, Directive) {
  case illustrations.all() |> list.shuffle |> list.take(round_count) {
    [] -> #(fresh(), Idle)
    [first, ..rest] -> {
      let #(paths, starts) = reveal(first)
      #(
        Game(
          phase: Playing(new_round(first, starts)),
          upcoming: rest,
          round_number: 1,
          score: 0,
          history: [],
        ),
        Show(paths, starts, True),
      )
    }
  }
}

pub fn set_guess(game: Game, text: String) -> Game {
  case game.phase {
    Playing(round) if !round.done ->
      Game(..game, phase: Playing(Round(..round, guess: text)))
    _ -> game
  }
}

/// Remember how many pixels the clock has uncovered. The count never goes
/// backwards, so a late message from the previous picture can't shrink the bar.
pub fn note_revealed(game: Game, count: Int) -> Game {
  case game.phase {
    Playing(round) -> {
      let count = count |> int.max(round.revealed) |> int.min(round.total)
      Game(..game, phase: Playing(Round(..round, revealed: count)))
    }
    _ -> game
  }
}

pub fn submit(game: Game) -> #(Game, Directive) {
  case game.phase {
    Playing(round) if !round.done ->
      case normalize(round.guess) {
        "" -> #(game, Idle)
        guess ->
          case accepts(round.art, guess) {
            True -> #(award(game, round, False), Finish)
            False -> #(
              Game(
                ..game,
                phase: Playing(
                  Round(
                    ..round,
                    guess: "",
                    feedback: Wrong(string.trim(round.guess)),
                  ),
                ),
              ),
              Idle,
            )
          }
      }
    _ -> #(game, Idle)
  }
}

pub fn skip(game: Game) -> #(Game, Directive) {
  case game.phase {
    Playing(round) if !round.done -> #(award(game, round, True), Finish)
    _ -> #(game, Idle)
  }
}

pub fn advance(game: Game) -> #(Game, Directive) {
  case game.phase {
    Playing(round) if round.done ->
      case game.upcoming {
        [] -> #(
          Game(..game, phase: Results, upcoming: []),
          Show(illustrations.logo(), [], False),
        )
        [next, ..rest] -> {
          let #(paths, starts) = reveal(next)
          #(
            Game(
              ..game,
              phase: Playing(new_round(next, starts)),
              upcoming: rest,
              round_number: game.round_number + 1,
            ),
            Show(paths, starts, True),
          )
        }
      }
    _ -> #(game, Idle)
  }
}

/// 1000 at the first pixel, falling in even steps to 100 when every pixel shows.
pub fn points_for(revealed: Int, total: Int) -> Int {
  let total = int.max(total, 1)
  let seen = revealed |> int.max(0) |> int.min(total)
  100 + 900 * { total - seen } / total
}

fn award(game: Game, round: Round, skipped: Bool) -> Game {
  let points = case skipped {
    True -> 0
    False -> points_for(round.revealed, round.total)
  }
  let feedback = case skipped {
    True -> Passed(round.art.name)
    False -> Correct(round.art.name, points)
  }
  let round =
    Round(
      ..round,
      guess: "",
      done: True,
      points:,
      revealed: round.total,
      feedback:,
    )
  Game(
    ..game,
    phase: Playing(round),
    score: game.score + points,
    history: list.append(game.history, [
      Summary(name: round.art.name, points:, skipped:),
    ]),
  )
}

fn reveal(art: Illustration) -> #(List(RenderPath), List(Float)) {
  pixels.animate(art.pixels, art.cols, art.rows)
}

fn new_round(art: Illustration, starts: List(Float)) -> Round {
  let total = list.length(starts)
  let revealed = list.count(starts, fn(t) { t <=. 0.0 })
  Round(
    art:,
    starts:,
    total:,
    revealed:,
    guess: "",
    feedback: Quiet,
    done: False,
    points: 0,
  )
}

fn accepts(art: Illustration, guess: String) -> Bool {
  let names = [normalize(art.name), ..list.map(art.aliases, normalize)]
  list.contains(names, guess) || list.contains(names, without_plural(guess))
}

fn without_plural(guess: String) -> String {
  case string.ends_with(guess, "s") && string.length(guess) > 3 {
    True -> string.drop_end(guess, 1)
    False -> guess
  }
}

fn normalize(raw: String) -> String {
  raw
  |> string.lowercase
  |> string.to_graphemes
  |> list.map(fn(ch) {
    case ch {
      "-" | "_" -> " "
      _ -> ch
    }
  })
  |> string.concat
  |> collapse_spaces
  |> strip_article
}

fn collapse_spaces(text: String) -> String {
  text
  |> string.split(" ")
  |> list.filter(fn(part) { part != "" })
  |> string.join(" ")
}

fn strip_article(text: String) -> String {
  drop_prefix(text, "the ")
  |> drop_prefix("an ")
  |> drop_prefix("a ")
}

fn drop_prefix(text: String, prefix: String) -> String {
  case string.starts_with(text, prefix) {
    True -> string.drop_start(text, string.length(prefix))
    False -> text
  }
}
