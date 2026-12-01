"""Temporary contact sheet for hand-authored pixel grids. Not part of the app."""

import struct
import zlib

PAL = {
    "x": (44, 38, 34),
    "z": (28, 23, 20),
    "R": (229, 72, 77),
    "r": (255, 141, 141),
    "D": (196, 38, 46),
    "P": (244, 163, 194),
    "p": (255, 212, 228),
    "O": (240, 138, 36),
    "o": (255, 192, 120),
    "Q": (210, 101, 18),
    "Y": (245, 196, 49),
    "y": (255, 231, 160),
    "U": (224, 154, 10),
    "G": (62, 163, 74),
    "g": (142, 212, 140),
    "F": (43, 116, 54),
    "B": (61, 154, 212),
    "b": (182, 224, 247),
    "N": (42, 111, 153),
    "W": (255, 253, 248),
    "w": (227, 234, 242),
    "S": (195, 204, 214),
    "K": (176, 122, 74),
    "k": (226, 188, 138),
    "C": (248, 230, 200),
    "E": (109, 70, 50),
    "M": (148, 100, 210),
    "m": (226, 200, 251),
    "H": (240, 180, 41),
    "A": (255, 216, 176),
    "T": (62, 184, 176),
    "t": (198, 243, 238),
}

BG = (246, 241, 231)

SPRITES = []


def add(name, aliases, rows):
    SPRITES.append((name, aliases, rows))


add("Apple", ["apples"], [
    "................",
    ".......gg.......",
    "......gGGg......",
    ".......xEx......",
    ".....xRRRRRx....",
    "....xRRRRRRRx...",
    "...xRRrRRRRRRx..",
    "...xRRRRRRRRRx..",
    "...xRRRRRRRRRRx.",
    "...xRRRRRRRRRRx.",
    "....xRRRRRRRRRx.",
    "....xRRRRRRRRDx.",
    ".....xRRRRRRDx..",
    "......xDDDDDx...",
    ".......xxxxx....",
    "................",
])

add("Strawberry", ["strawberries"], [
    "................",
    "......xGGGx.....",
    ".....xGgggGx....",
    "......xGxGx.....",
    ".....xxRRRxx....",
    "....xRRRRRRRx...",
    "...xRRzRRzRRRx..",
    "...xRRRRRRRRRx..",
    "...xRzRRzRRzRx..",
    "...xRRRRRRRRRx..",
    "....xRzRRzRRx...",
    "....xRRRRRRRx...",
    ".....xRRRRRx....",
    "......xRRRx.....",
    ".......xxx......",
    "................",
])

add("Watermelon", ["water melon", "melon"], [
    "................",
    "..xxxxxxxxxxxx..",
    ".xGGGGGGGGGGGGx.",
    "xGFFFFFFFFFFFFGx",
    "xFWWWWWWWWWWWWWx",
    "xWRRRRRRRRRRRRWx",
    ".xRRzRRRRzRRRRx.",
    "..xRRRRRRRRRRx..",
    "...xRzRRRRzRx...",
    "....xRRRRRRx....",
    ".....xRRRRx.....",
    "......xRRx......",
    ".......xx.......",
    "................",
    "................",
    "................",
])

add("Banana", ["bananas"], [
    "................",
    ".......xxxxx....",
    ".....xxYYYYYx...",
    "....xYYYYYYYx...",
    "....xYYyYYYx....",
    "...xYYYYYYx.....",
    "...xYYYYYx......",
    "..xYYYYYx.......",
    "..xYYYYx........",
    "...xYYYYx.......",
    "....xYYYYx......",
    ".....xYYYYx.....",
    "......xYYYYxx...",
    ".......xYYQEx...",
    "........xxxx....",
    "................",
])

add("Cherry", ["cherries"], [
    "................",
    "......xx........",
    ".....xGGx.......",
    "....xGG.x.......",
    "...xG...xx......",
    "..xG.....xx.....",
    ".xRRx...xRRx....",
    "xRRRRx.xRRRRx...",
    "xRrRRx.xRrRRx...",
    "xRRRRx.xRRRRx...",
    ".xRRx...xRRx....",
    "..xx.....xx.....",
    "................",
    "................",
    "................",
    "................",
])

add("Carrot", ["carrots"], [
    "................",
    ".....xxGGx......",
    "....xGG..Gx.....",
    ".....xGGx.......",
    "......xOx.......",
    ".....xOOOx......",
    ".....xOOOx......",
    "....xOOOOx......",
    "....xOoOOx......",
    "...xOOOOOx......",
    "...xOOOOOx......",
    "..xOOOOOOx......",
    "...xOOOOOx......",
    "....xOOOOx......",
    ".....xOOx.......",
    "......xx........",
])

add("Mushroom", ["mushrooms", "toadstool"], [
    "................",
    "...xxxxxxxxxx...",
    "..xRRRRRRRRRRx..",
    ".xRRxRRxRRxRRRx.",
    ".xRRxRRxRRxRRRx.",
    "xRRRRRRRRRRRRRRx",
    "xRRRRRRRRRRRRRRx",
    ".xRRRRRRRRRRRRx.",
    "..xxxxxxxxxxxx..",
    "....xxCCCCxx....",
    "....xCCCCCCx....",
    "....xCCCCCCx....",
    "....xCCCCCCx....",
    ".....xxxxxx.....",
    "................",
    "................",
])

add("Pizza", ["pizza slice", "slice of pizza"], [
    "................",
    ".xxxxxxxxxxxxxx.",
    ".xKKKKKKKKKKKKx.",
    "..xKYYYYYYYYYx..",
    "...xYRRRYYYYYx..",
    "....xYYYYRRYx...",
    ".....xYYYYYYx...",
    "......xYRRYYx...",
    ".......xYYYYx...",
    "........xYYx....",
    ".........xx.....",
    "................",
    "................",
    "................",
    "................",
    "................",
])

add("Ice cream", ["ice cream cone", "icecream"], [
    "................",
    "....xxxxxxxx....",
    "...xPPPPPPPPx...",
    "..xPPPpPPPPPPx..",
    "..xPPPPPPPPPPx..",
    "...xPPPPPPPPx...",
    "....xYYYYYYx....",
    ".....xYUYUYx....",
    "......xYYYx.....",
    "......xYUYx.....",
    ".......xYx......",
    "......xKKKx.....",
    ".....xKKKKKx....",
    "......xxxx......",
    "................",
    "................",
])

add("Cupcake", ["cupcakes", "cup cake"], [
    "................",
    ".......xx.......",
    "......xRRx......",
    ".......xx.......",
    "....xxxxxxxx....",
    "...xPPPPPPPPx...",
    "..xPPpPPPPPPPx..",
    "..xPPPPPPPPPPx..",
    "...xPPPPPPPPx...",
    "....xxxxxxxx....",
    "....xCCCCCCCx...",
    "....xCKkKKkCx...",
    "....xCCCCCCCx...",
    "....xCKkKKkCx...",
    ".....xxxxxxx....",
    "................",
])

add("Heart", ["hearts"], [
    "................",
    "................",
    "...xx....xx.....",
    "..xrRx..xRRx....",
    ".xRRRRxxRRRRx...",
    ".xRRRRRRRRRRx...",
    ".xRRRRRRRRRRx...",
    "..xRRRRRRRRx....",
    "...xRRRRRRx.....",
    "....xRRRRx......",
    ".....xRRx.......",
    "......xx........",
    "................",
    "................",
    "................",
    "................",
])

add("Star", ["stars"], [
    "................",
    ".......xx.......",
    "......xYYx......",
    "......xYYx......",
    ".....xYYYYx.....",
    ".xxxxYYYYYxxxx..",
    ".xYYYYYYYYYYYx..",
    "..xYYYYYYYYYx...",
    "...xYYYYYYYx....",
    "...xYYxxYYx.....",
    "..xYYx..xYYx....",
    "..xYx....xYx....",
    "...x......x.....",
    "................",
    "................",
    "................",
])

add("Moon", ["crescent", "crescent moon"], [
    "................",
    "................",
    "...xxxxxxx......",
    "..xxyYYYYYx.....",
    ".xxYYYYYxx......",
    ".xYYYYYxx.......",
    "xxYYYYxx........",
    "xYYYYYx.........",
    "xYYYYYx.........",
    "xxYYYYxx........",
    ".xYYYYYxx.......",
    ".xxYYYYYxx......",
    "..xxYYYYYx......",
    "...xxxxxxx......",
    "................",
    "................",
])

add("Sun", ["sunshine"], [
    ".......xx.......",
    ".......xx.......",
    "..xx........xx..",
    "..xx........xx..",
    "......xxxx......",
    ".....xyYYYx.....",
    "....xYYYYYYx....",
    "xx..xYYYYYYx..xx",
    "xx..xYYYYYYx..xx",
    "....xYYYYYYx....",
    ".....xYYYYx.....",
    "......xxxx......",
    "..xx........xx..",
    "..xx........xx..",
    ".......xx.......",
    ".......xx.......",
])

add("Cloud", ["clouds"], [
    "................",
    "................",
    "......xxxx......",
    "....xxwwwwxx....",
    "...xwwwwwwwxx...",
    "..xwwwwwwwwwwx..",
    ".xxwwwwwwwwwwwx.",
    "xwwwwwwwwwwwwwwx",
    "xwwwwwwwwwwwwwwx",
    ".xxxxxxxxxxxxxx.",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
])

add("Flower", ["flowers", "blossom"], [
    "................",
    "......xPPx......",
    "......xPPx......",
    ".......xx.......",
    "..xPx..xx..xPx..",
    ".xPPPxxxxPPPPx..",
    "..xPPxYYYYxPPx..",
    "...xxYYYYYYxx...",
    "..xPPxYYYYxPPx..",
    ".xPPPxxxxPPPPx..",
    "..xPx..xx..xPx..",
    ".......xx.......",
    "......xGGx......",
    "......xGGx......",
    ".....xxGxx......",
    "......xxx.......",
])

add("Rainbow", ["rainbows"], [
    "................",
    "...xxxxxxxxxx...",
    "..xRRRRRRRRRRx..",
    ".xRROOOOOOOORRx.",
    "xRROOYYYYYYOORRx",
    "xROOYYGGGGYYOOx.",
    "xROYYG....GYYOx.",
    ".xOYYx....xYYx..",
    "..xYx......xYx..",
    "...x........x...",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
])

add("Umbrella", ["umbrellas"], [
    "................",
    ".....xxxxxx.....",
    "...xxRRRRRRxx...",
    "..xRRRRRRRRRRx..",
    ".xRWRWRWRWRWRWx.",
    ".xRWRWRWRWRWRWx.",
    "..x.x.x.x.x.xx..",
    "......xx........",
    "......xx........",
    "......xx........",
    "......xx........",
    "......xxxxx.....",
    ".........xx.....",
    "................",
    "................",
    "................",
])

add("Balloon", ["balloons"], [
    "................",
    ".....xxxxxx.....",
    "...xxRRRRRRxx...",
    "..xRRRrRRRRRRx..",
    "..xRRRRRRRRRRx..",
    "..xRRRRRRRRRRx..",
    "...xRRRRRRRRx...",
    "....xRRRRRRx....",
    "......xxxx......",
    ".......xx.......",
    ".......xx.......",
    ".......xx.......",
    ".......xx.......",
    ".......xx.......",
    ".......xx.......",
    "................",
])

add("Gift box", ["gift", "present", "presents", "giftbox"], [
    "................",
    ".....xx..xx.....",
    "....xRRxxRRx....",
    "...xxRRRRRRxx...",
    "..xxxxxxxxxxxx..",
    "..xBBBRRRRBBBx..",
    "..xBBBRRRRBBBx..",
    "..xBBBRRRRBBBx..",
    "..xBBBBBBBBBBx..",
    "..xBBBRRRRBBBx..",
    "..xBBBRRRRBBBx..",
    "..xBBBBBBBBBBx..",
    "...xxxxxxxxxx...",
    "................",
    "................",
    "................",
])

add("Pencil", ["pencils"], [
    "................",
    "......xxxx......",
    ".....xPPPPx.....",
    ".....xPpPPx.....",
    ".....xxxxxx.....",
    ".....xKKKKx.....",
    ".....xYYYYx.....",
    ".....xYyYYx.....",
    ".....xYYYYx.....",
    ".....xYYYYx.....",
    ".....xYyYYx.....",
    ".....xYYYYx.....",
    ".....xUUUUx.....",
    "......xxxx......",
    ".......xx.......",
    "................",
])

add("Envelope", ["envelopes", "letter", "mail"], [
    "................",
    ".xxxxxxxxxxxxxx.",
    ".xWWWWWWWWWWWWx.",
    ".xWx........xWx.",
    ".xWxx......xxWx.",
    ".xWx.xx..xx.xWx.",
    ".xWx..xxxx..xWx.",
    ".xWx...xx...xWx.",
    ".xWWWWWWWWWWWWx.",
    ".xWWWWWWWWWWWWx.",
    ".xxxxxxxxxxxxxx.",
    "................",
    "................",
    "................",
    "................",
    "................",
])

add("Candle", ["candles"], [
    "................",
    ".......xx.......",
    "......xYYx......",
    "......xOOx......",
    ".....xxOOxx.....",
    "......xxxx......",
    "......xCCx......",
    "......xCCx......",
    "......xCCx......",
    "......xCCx......",
    "......xCCx......",
    ".....xCCCCx.....",
    "....xxEEEExx....",
    "....xxxxxxxx....",
    "................",
    "................",
])

add("Key", ["keys"], [
    "................",
    ".xxxxxxxxxx.....",
    "xHHHHHHHHHHx....",
    "xHHH....HHHx....",
    "xHHH....HHHx....",
    "xHHHHHHHHHHx....",
    ".xxxxxxxxxx.....",
    ".....xx.........",
    ".....xx.........",
    ".....xx...x.....",
    ".....xx...x.....",
    ".....xxxxxxx....",
    ".....xx.........",
    "................",
    "................",
    "................",
])

add("Sword", ["swords"], [
    "................",
    ".......xx.......",
    "......xWWx......",
    "......xWWx......",
    "......xWWx......",
    "......xWWx......",
    "......xWWx......",
    "......xWWx......",
    "...xxxxxxxxxx...",
    "....xHHHHHHx....",
    ".....xEEEEx.....",
    ".....xEEEEx.....",
    ".....xHHHHx.....",
    "......xxxx......",
    ".......xx.......",
    "................",
])

add("Diamond", ["gem", "jewel", "diamonds"], [
    "................",
    ".......xx.......",
    "......xBBx......",
    ".....xBBBBx.....",
    "....xBBbBBBx....",
    "...xBBBBBBbbx...",
    "..xBBBBBBBBbbx..",
    "..xBBBBBBBBbx...",
    "...xBBBBBBbx....",
    "....xBBBBbx.....",
    ".....xBBBx......",
    "......xBx.......",
    ".......x........",
    "................",
    "................",
    "................",
])

add("Potion bottle", ["potion", "potions", "flask"], [
    "................",
    ".......xx.......",
    "......xCCx......",
    "......xCCx......",
    "......xxxx......",
    ".....xMMMMx.....",
    "....xMMmmMMx....",
    "...xMMMMMMMx....",
    "...xMMMMMMMx....",
    "...xMMMMmMMx....",
    "....xMMMMMMx....",
    ".....xMMMMx.....",
    "......xxxx......",
    "................",
    "................",
    "................",
])

add("Coffee mug", ["coffee", "mug", "coffee cup"], [
    "................",
    ".....x....x.....",
    ".....xx..xx.....",
    "...xxxxxxxxxx...",
    "..xKKKKKKKKKxx..",
    "..xEEEEEEEEECx.x",
    ".xxEEEEEEEEEx.x.",
    ".x.xEEEEEEEEx.x.",
    ".x.xCCCCCCCCxx..",
    "..xCCCCCCCCCx...",
    "...xxxxxxxxxx...",
    "................",
    "................",
    "................",
    "................",
    "................",
])

add("Clock", ["clocks"], [
    "................",
    "....xxxxxxxx....",
    "...xCCCCCCCCx...",
    "..xCCCCCxCCCCx..",
    "..xCCCCCxCCCCx..",
    "..xCCCCCxCCCCx..",
    "..xCCCCxxxxCCCx.",
    "..xCCCCCCCCCCx..",
    "..xCCCCCCCCCCx..",
    "...xCCCCCCCCx...",
    "....xxxxxxxx....",
    "................",
    "................",
    "................",
    "................",
    "................",
])

add("House", ["home", "cottage", "houses"], [
    "................",
    ".......xx.......",
    "......xRRx......",
    ".....xRRRRx.....",
    "....xRRRRRRx....",
    "...xRRRRRRRRx...",
    "..xRRRRRRRRRRx..",
    ".xxxxxxxxxxxxxxx",
    ".xCCxxxxxxxxCCx.",
    ".xCCxWWxxWWxCCx.",
    ".xCCxWWxxWWxCCx.",
    ".xCCxxxxxxxxCCx.",
    ".xCCxxxDDxxxCCx.",
    ".xCCxxxDDxxxCCx.",
    ".xxxxxxxxxxxxxx.",
    "................",
])


def main():
    bad = False
    for name, _, rows in SPRITES:
        for i, row in enumerate(rows):
            if len(row) != 16:
                bad = True
                print(f"{name} row {i} len {len(row)}: [{row}]")
            for ch in row:
                if ch != "." and ch not in PAL:
                    bad = True
                    print(f"{name} bad char {ch!r}")
        if len(rows) != 16:
            bad = True
            print(f"{name} has {len(rows)} rows")
    print(f"{len(SPRITES)} sprites")
    if bad:
        raise SystemExit(1)
    render()


def render():
    scale = 10
    label_h = 18
    pad = 10
    cols = 6
    rows_n = (len(SPRITES) + cols - 1) // cols
    cell = 16 * scale
    tw = cols * (cell + pad) + pad
    th = rows_n * (cell + label_h + pad) + pad
    img = bytearray(BG * 3 * tw * th) if False else None
    pixels = [BG[:] for _ in range(th * tw)]
    # simpler flat
    buf = bytearray()
    pix = [[BG for _ in range(tw)] for _ in range(th)]

    def text(x, y, s):
        # tiny 3x5 glyphs for labels is overkill; skip bitmap font
        pass

    for i, (name, _, rows) in enumerate(SPRITES):
        c = i % cols
        r = i // cols
        ox = pad + c * (cell + pad)
        oy = pad + r * (cell + label_h + pad)
        for gy, row in enumerate(rows):
            for gx, ch in enumerate(row):
                if ch == ".":
                    continue
                color = PAL[ch]
                for dy in range(scale):
                    for dx in range(scale):
                        pix[oy + gy * scale + dy][ox + gx * scale + dx] = color
        # name bar
        for dx in range(min(len(name) * 4, cell)):
            yy = oy + cell + 6
            if yy < th:
                pix[yy][ox + dx] = (58, 50, 44)

    raw = bytearray()
    for row in pix:
        raw.append(0)
        for (r, g, b) in row:
            raw.extend((r, g, b))
    write_png("sprites.png", tw, th, bytes(raw))
    print("wrote sprites.png", tw, th)


def write_png(path, w, h, raw):
    def chunk(tag, data):
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    ihdr = struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0)
    png = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", zlib.compress(raw, 9)) + chunk(b"IEND", b"")
    open(path, "wb").write(png)


def emit_gleam(path):
    def hex_of(rgb):
        return "#{:02x}{:02x}{:02x}".format(*rgb)

    def fn_name(name):
        return name.lower().replace(" ", "_")

    lines = []
    w = lines.append
    w("//// Hand-made pixel illustrations for Pixel Reveal.")
    w("////")
    w("//// A grid character is one cell: \".\" is empty and every other character is a")
    w("//// color in `palette`. `pixels` turns the nonempty cells into line paths the")
    w("//// animator already reveals over time. These pictures are drawn by hand.")
    w("")
    w("import gleam/int")
    w("import gleam/list")
    w("import pixels.{type Pixel}")
    w("import render.{type RenderPath}")
    w("")
    w("pub type Illustration {")
    w("  Illustration(")
    w("    name: String,")
    w("    aliases: List(String),")
    w("    pixels: List(Pixel),")
    w("    cols: Int,")
    w("    rows: Int,")
    w("  )")
    w("}")
    w("")
    w("pub fn all() -> List(Illustration) {")
    w("  [")
    for name, _, _ in SPRITES:
        w(f"    {fn_name(name)}(),")
    w("  ]")
    w("}")
    w("")
    w("/// Heart, star, and moon, drawn in full as the title and results decoration.")
    w("pub fn logo() -> List(RenderPath) {")
    w("  let icons = [heart(), star(), moon()]")
    w("  let cell = 16.0")
    w("  let gap = 48.0")
    w("  let widths = list.map(icons, fn(icon) { int.to_float(icon.cols) *. cell })")
    w("  let total =")
    w("    list.fold(widths, 0.0, fn(sum, width) { sum +. width })")
    w("    +. gap *. int.to_float(list.length(icons) - 1)")
    w("  place_icons(icons, 0.0 -. total /. 2.0, cell, gap, [])")
    w("}")
    w("")
    w("fn place_icons(")
    w("  icons: List(Illustration),")
    w("  x: Float,")
    w("  cell: Float,")
    w("  gap: Float,")
    w("  acc: List(List(RenderPath)),")
    w(") -> List(RenderPath) {")
    w("  case icons {")
    w("    [] -> acc |> list.reverse |> list.flatten")
    w("    [icon, ..rest] -> {")
    w("      let width = int.to_float(icon.cols) *. cell")
    w("      let paths =")
    w("        pixels.still(")
    w("          icon.pixels,")
    w("          icon.cols,")
    w("          icon.rows,")
    w("          x +. width /. 2.0,")
    w("          0.0,")
    w("          cell,")
    w("        )")
    w("      place_icons(rest, x +. width +. gap, cell, gap, [paths, ..acc])")
    w("    }")
    w("  }")
    w("}")
    w("")
    w("fn palette() -> List(#(String, String)) {")
    w("  [")
    for key, rgb in PAL.items():
        w(f'    #("{key}", "{hex_of(rgb)}"),')
    w("  ]")
    w("}")
    w("")
    w("fn sprite(")
    w("  name: String,")
    w("  aliases: List(String),")
    w("  rows: List(String),")
    w(") -> Illustration {")
    w("  let #(pixels, cols, height) = pixels.from_rows(rows, palette())")
    w("  Illustration(name:, aliases:, pixels:, cols:, rows: height)")
    w("}")
    w("")
    for name, aliases, rows in SPRITES:
        w(f"fn {fn_name(name)}() -> Illustration {{")
        alias_src = ", ".join(f'"{a}"' for a in aliases)
        w(f'  sprite("{name}", [{alias_src}], [')
        for row in rows:
            w(f'    "{row}",')
        w("  ])")
        w("}")
        w("")
    with open(path, "w") as f:
        f.write("\n".join(lines) + "\n")
    print("wrote", path)


if __name__ == "__main__":
    main()
    emit_gleam("src/illustrations.gleam")
