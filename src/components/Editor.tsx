import { python } from '@codemirror/lang-python';
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { EditorView } from '@codemirror/view';
import { tags } from '@lezer/highlight';
import CodeMirror from '@uiw/react-codemirror';

const theme = EditorView.theme({
  '&': { backgroundColor: 'transparent', color: '#e6e6e6', fontSize: '14px' },
  '&.cm-focused': { outline: 'none' },
  '.cm-scroller': { fontFamily: 'var(--font-mono)', lineHeight: '1.7' },
  '.cm-content': { padding: '12px 0', caretColor: '#e6e6e6' },
  '.cm-cursor': { borderLeftColor: '#e6e6e6' },
  '.cm-gutters': { backgroundColor: '#0f1420', color: '#4b5263', border: 'none', paddingLeft: '6px' },
  '.cm-activeLine, .cm-activeLineGutter': { backgroundColor: '#151b27' },
  '&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground': { backgroundColor: '#2e3646' },
}, { dark: true });

const colors = syntaxHighlighting(HighlightStyle.define([
  { tag: [tags.keyword, tags.bool, tags.null, tags.operatorKeyword], color: '#ff8c6b' },
  { tag: [tags.function(tags.variableName), tags.function(tags.propertyName), tags.number], color: '#6cb6ff' },
  { tag: tags.comment, color: '#8a93a6' },
]));

const extensions = [python(), colors, EditorView.contentAttributes.of({ 'aria-label': 'Python code' })];

type Props = { value: string; onChange: (value: string) => void };

/** Loaded on demand because CodeMirror is large. Press Escape, then Tab, to leave with the keyboard. */
export default function Editor({ value, onChange }: Props) {
  return (
    <CodeMirror
      value={value}
      onChange={onChange}
      theme={theme}
      extensions={extensions}
      minHeight="220px"
      maxHeight="480px"
      basicSetup={{ foldGutter: false, tabSize: 4 }}
      indentWithTab
    />
  );
}
