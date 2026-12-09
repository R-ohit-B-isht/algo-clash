import { EditorView, keymap, lineNumbers, highlightActiveLine, highlightActiveLineGutter, drawSelection, highlightSpecialChars, rectangularSelection } from "@codemirror/view";
import { EditorState, Compartment } from "@codemirror/state";
import { defaultKeymap, history, historyKeymap, indentWithTab, toggleComment } from "@codemirror/commands";
import { indentUnit, bracketMatching, indentOnInput, foldGutter, foldKeymap, syntaxHighlighting, HighlightStyle } from "@codemirror/language";
import { closeBrackets, closeBracketsKeymap, autocompletion, completionKeymap, completeFromList } from "@codemirror/autocomplete";
import { searchKeymap, highlightSelectionMatches, search } from "@codemirror/search";
import { python, pythonLanguage } from "@codemirror/lang-python";
import { tags as t } from "@lezer/highlight";
import { vim } from "@replit/codemirror-vim";

const hl = HighlightStyle.define([
  { tag: [t.keyword, t.controlKeyword, t.operatorKeyword, t.definitionKeyword, t.moduleKeyword], color: "var(--cm-kw)" },
  { tag: [t.string, t.special(t.string)], color: "var(--cm-str)" },
  { tag: [t.number, t.bool, t.null], color: "var(--cm-num)" },
  { tag: [t.comment, t.lineComment], color: "var(--cm-com)", fontStyle: "italic" },
  { tag: [t.function(t.variableName), t.function(t.propertyName), t.definition(t.variableName)], color: "var(--cm-fn)" },
  { tag: [t.className, t.typeName, t.standard(t.variableName)], color: "var(--cm-type)" },
  { tag: [t.self, t.atom], color: "var(--cm-kw)" },
  { tag: t.operator, color: "var(--cm-op)" },
  { tag: t.meta, color: "var(--cm-type)" },
]);
const theme = EditorView.theme({
  "&": { height: "100%", fontSize: "var(--cm-size, 13.5px)", color: "var(--ink)", backgroundColor: "transparent" },
  ".cm-scroller": { fontFamily: "var(--mono)", lineHeight: "1.6", overflow: "auto" },
  ".cm-content": { padding: "10px 0", caretColor: "var(--ink)" },
  ".cm-gutters": { backgroundColor: "transparent", color: "var(--faint)", border: "none", paddingLeft: "6px" },
  ".cm-activeLineGutter": { backgroundColor: "transparent", color: "var(--ink)" },
  ".cm-activeLine": { backgroundColor: "var(--cm-line)" },
  "&.cm-focused": { outline: "none" },
  "&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection": { backgroundColor: "var(--cm-sel)" },
  ".cm-cursor": { borderLeftColor: "var(--ink)", borderLeftWidth: "2px" },
  ".cm-matchingBracket": { backgroundColor: "var(--cm-sel)", outline: "1px solid var(--line-strong)" },
  ".cm-tooltip": { backgroundColor: "var(--surface)", border: "1px solid var(--line-strong)", borderRadius: "6px", color: "var(--ink)", boxShadow: "0 8px 24px rgba(0,0,0,.18)" },
  ".cm-tooltip-autocomplete ul li[aria-selected]": { backgroundColor: "var(--accent)", color: "#fff" },
  ".cm-panels": { backgroundColor: "var(--surface)", color: "var(--ink)", borderColor: "var(--line)" },
  ".cm-textfield, .cm-button": { fontFamily: "inherit", fontSize: "12px" },
  ".cm-foldGutter span": { color: "var(--faint)" },
  ".cm-errline": { backgroundColor: "var(--cm-err)" },
});
const words = "self len range enumerate sorted reversed zip map filter sum min max abs any all int str float bool list dict set tuple print isinstance append extend pop insert remove sort reverse index count items keys values get setdefault add discard update join split strip lower upper startswith endswith replace find isdigit isalpha isalnum ord chr divmod pow round float('inf') defaultdict Counter deque heapq heappush heappop heapify heappushpop nlargest nsmallest bisect_left bisect_right insort lru_cache cache OrderedDict List Dict Set Tuple Optional ListNode TreeNode math.inf math.sqrt math.ceil math.floor math.gcd popleft appendleft most_common nonlocal".split(" ").map((w) => ({ label: w, type: /^[A-Z]/.test(w) ? "class" : "function" }));

export function make(parent, opts) {
  const o = opts || {};
  const ro = new Compartment(), vm = new Compartment();
  const view = new EditorView({
    parent,
    state: EditorState.create({
      doc: o.doc || "",
      extensions: [
        vm.of(o.vim ? vim() : []),
        lineNumbers(), highlightActiveLineGutter(), highlightSpecialChars(), history(), foldGutter(), drawSelection(),
        EditorState.allowMultipleSelections.of(true), indentOnInput(), syntaxHighlighting(hl), bracketMatching(), closeBrackets(),
        autocompletion({ activateOnTyping: true }), rectangularSelection(), highlightActiveLine(), highlightSelectionMatches(), search({ top: true }),
        indentUnit.of("    "), EditorState.tabSize.of(4), python(), pythonLanguage.data.of({ autocomplete: completeFromList(words) }),
        keymap.of([
          { key: "Mod-Enter", run: () => { o.onRun && o.onRun(); return true; } },
          { key: "Mod-'", run: () => { o.onRun && o.onRun(); return true; } },
          { key: "Mod-Shift-Enter", run: () => { o.onSubmit && o.onSubmit(); return true; } },
          ...closeBracketsKeymap, ...defaultKeymap, ...searchKeymap, ...historyKeymap, ...foldKeymap, ...completionKeymap, indentWithTab,
        ]),
        theme, ro.of(EditorState.readOnly.of(!!o.readOnly)),
        EditorView.contentAttributes.of({ "aria-label": o.label || "Python code", autocapitalize: "off", autocorrect: "off", spellcheck: "false" }),
        EditorView.updateListener.of((u) => {
          if (u.docChanged && o.onChange) o.onChange(u.state.doc.toString());
          if ((u.selectionSet || u.docChanged) && o.onCursor) { const h = u.state.selection.main.head, l = u.state.doc.lineAt(h); o.onCursor(l.number, h - l.from + 1); }
        }),
      ],
    }),
  });
  return {
    view,
    get value() { return view.state.doc.toString(); },
    set value(v) { view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: v } }); },
    focus() { view.focus(); },
    goto(line) { const n = Math.max(1, Math.min(line, view.state.doc.lines)); const l = view.state.doc.line(n); view.dispatch({ selection: { anchor: l.from }, scrollIntoView: true }); view.focus(); },
    setVim(on) { view.dispatch({ effects: vm.reconfigure(on ? vim() : []) }); },
    destroy() { view.destroy(); },
  };
}
