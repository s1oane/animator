// The code editor (CodeMirror 6).
//
// The draw-function editor is a real CodeMirror 6 instance rather than a plain
// <textarea>, giving us automatic indentation, matching-bracket highlighting,
// bracket auto-closing, and Gleam syntax highlighting. Lustre renders only an
// empty `unsafe_raw_html` mount node (#code-editor) and never re-patches it
// (its inner_html stays ""), so the CodeMirror DOM we inject survives re-renders.
// A re-render can still replace the node, such as when an element is added before
// it or the panel leaves the view and returns, so attachEditor moves the editor
// into the new one.
import { autocomplete, commands, highlight, language, state, view } from "./codemirror.mjs";

let cmView = null;
let pendingMount = null;
let cmObserver = null;

// Lezer highlight-tag → token-name mapping for our hand-written Gleam tokenizer.
// (The grammar itself is small enough that a StreamLanguage tokenizer is simpler
// than pulling in a full Lezer grammar; the heavy lifting — highlighting,
// indentation, bracket matching — is all CodeMirror's.)
function defineGleam(StreamLanguage) {
  const keywords = new Set([
    "fn", "case", "let", "const", "import", "use", "type", "pub", "as", "if",
    "todo", "panic", "assert",
  ]);
  return StreamLanguage.define({
    token(stream) {
      if (stream.eatSpace()) return null;
      if (stream.match(/^\/\/.*/)) return "comment";
      if (stream.match(/^"(?:[^"\\]|\\.)*"?/)) return "string";
      if (stream.match(/^[0-9]+\.[0-9]+/) || stream.match(/^[0-9]+/)) return "number";
      if (stream.match(/^(True|False|Nil|Ok|Error)\b/)) return "atom";
      const word = stream.match(/^[A-Za-z_][A-Za-z0-9_]*/);
      if (word) {
        if (keywords.has(word[0])) return "keyword";
        if (/^[A-Z]/.test(word[0])) return "typeName"; // Point, Path, ...
        return "variableName";
      }
      if (stream.match(/^(\+\.|-\.|\*\.|\/\.|<=\.|>=\.|<\.|>\.|==|!=|->|<-|\|>|=)/))
        return "operator";
      stream.next();
      return null;
    },
    languageData: { commentTokens: { line: "//" } },
  });
}

const { tags: t } = highlight;
const theme = view.EditorView.theme(
  {
    "&": { color: "#d4c5a0", backgroundColor: "#0d0d1a", height: "100%" },
    ".cm-content": {
      fontFamily: "monospace",
      fontSize: "13px",
      padding: "16px 0",
    },
    ".cm-gutters": {
      backgroundColor: "#0d0d1a",
      color: "#3a3a5e",
      border: "none",
    },
    ".cm-activeLine": { backgroundColor: "#16162c" },
    ".cm-activeLineGutter": { backgroundColor: "#16162c" },
    "&.cm-focused .cm-matchingBracket": {
      backgroundColor: "#2a4a3a",
      color: "#fff",
    },
    ".cm-scroller": { overflow: "auto" },
    "&.cm-focused": { outline: "1px solid #6a6aaa" },
  },
  { dark: true },
);
const highlightStyle = language.HighlightStyle.define([
  { tag: t.keyword, color: "#c792ea" },
  { tag: t.comment, color: "#6a7a6a", fontStyle: "italic" },
  { tag: t.string, color: "#c3e88d" },
  { tag: t.number, color: "#f78c6c" },
  { tag: [t.atom, t.bool], color: "#82aaff" },
  { tag: t.typeName, color: "#ffcb6b" },
  { tag: t.variableName, color: "#d4c5a0" },
  { tag: t.operator, color: "#89ddff" },
]);
const gleam = defineGleam(language.StreamLanguage);

function createEditor(parent, doc, onChange) {
  const updateListener = view.EditorView.updateListener.of((u) => {
    if (u.docChanged) onChange(u.state.doc.toString());
  });
  const startState = state.EditorState.create({
    doc,
    extensions: [
      view.lineNumbers(),
      view.highlightActiveLine(),
      view.highlightActiveLineGutter(),
      commands.history(),
      view.drawSelection(),
      language.indentOnInput(),
      language.indentUnit.of("  "),
      language.bracketMatching(),
      autocomplete.closeBrackets(),
      language.syntaxHighlighting(highlightStyle),
      gleam,
      view.keymap.of([
        ...autocomplete.closeBracketsKeymap,
        ...commands.defaultKeymap,
        ...commands.historyKeymap,
        commands.indentWithTab,
      ]),
      theme,
      view.EditorView.lineWrapping,
      updateListener,
    ],
  });
  return new view.EditorView({ state: startState, parent });
}

function attachEditor() {
  const mount = document.getElementById("code-editor");
  if (!mount) return;
  if (pendingMount) {
    const { text, onChange } = pendingMount;
    pendingMount = null;
    cmView = createEditor(mount, text, onChange);
  } else if (cmView && !cmView.dom.isConnected) {
    // Keep the document and undo history when Lustre replaces the mount node.
    mount.replaceChildren(cmView.dom);
    cmView.requestMeasure();
    if (document.activeElement === document.body) cmView.focus();
  }
}

export function mountEditor(text, onChange) {
  if (cmView) {
    cmView.destroy();
    cmView = null;
  }
  pendingMount = { text, onChange };
  if (!cmObserver) {
    // Lustre can run the mount effect before committing the new DOM.
    cmObserver = new MutationObserver(attachEditor);
    cmObserver.observe(document.body, { childList: true, subtree: true });
  }
  attachEditor();
}
