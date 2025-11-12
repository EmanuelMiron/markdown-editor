import { forwardRef, useImperativeHandle, useRef, useEffect } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { markdown } from '@codemirror/lang-markdown';
import { oneDark } from '@codemirror/theme-one-dark';
import { EditorView } from '@codemirror/view';
import { highlightSelectionMatches } from '@codemirror/search';

interface EditorPanelProps {
  content: string;
  onChange: (value: string) => void;
  onScroll?: (scrollTop: number) => void;
  isDarkTheme: boolean;
  className?: string;
}

export interface EditorPanelRef {
  view: EditorView | null;
  focus: () => void;
  getSelection: () => { from: number; to: number; text: string };
  insertText: (text: string) => void;
  replaceSelection: (text: string) => void;
}

export const EditorPanel = forwardRef<EditorPanelRef, EditorPanelProps>(
  ({ content, onChange, onScroll, isDarkTheme, className = '' }, ref) => {
    const editorRef = useRef<{ view: EditorView } | null>(null);
    const viewRef = useRef<EditorView | null>(null);

    useImperativeHandle(ref, () => ({
      get view() {
        return viewRef.current;
      },
      focus: () => {
        if (viewRef.current) {
          viewRef.current.focus();
        }
      },
      getSelection: () => {
        if (viewRef.current) {
          const { from, to } = viewRef.current.state.selection.main;
          const text = viewRef.current.state.doc.sliceString(from, to);
          return { from, to, text };
        }
        return { from: 0, to: 0, text: '' };
      },
      insertText: (text: string) => {
        if (viewRef.current) {
          const { from } = viewRef.current.state.selection.main;
          viewRef.current.dispatch({
            changes: { from, insert: text },
            selection: { anchor: from + text.length }
          });
        }
      },
      replaceSelection: (text: string) => {
        if (viewRef.current) {
          const { from, to } = viewRef.current.state.selection.main;
          viewRef.current.dispatch({
            changes: { from, to, insert: text },
            selection: { anchor: from + text.length }
          });
        }
      }
    }));

    const extensions = [
      markdown(),
      EditorView.lineWrapping,
      EditorView.theme({
        '&': {
          fontSize: '14px',
          fontFamily: '"Fira Code", "Monaco", "Menlo", "Ubuntu Mono", monospace'
        },
        '.cm-content': {
          padding: '16px',
          minHeight: '100%'
        },
        '.cm-focused': {
          outline: 'none'
        },
        '.cm-editor': {
          height: '100%'
        },
        '.cm-scroller': {
          fontFamily: 'inherit'
        }
      }),
      highlightSelectionMatches(),
      EditorView.updateListener.of((update) => {
        if (update.docChanged) {
          onChange(update.state.doc.toString());
        }
        if (update.geometryChanged || update.viewportChanged) {
          if (onScroll && viewRef.current) {
            const scrollTop = viewRef.current.scrollDOM.scrollTop;
            onScroll(scrollTop);
          }
        }
      })
    ];

    if (isDarkTheme) {
      extensions.push(oneDark);
    }

    useEffect(() => {
      if (editorRef.current && editorRef.current.view) {
        viewRef.current = editorRef.current.view;
      }
    }, []);

    return (
      <div className={`${className} h-full overflow-hidden`}>
        <CodeMirror
          ref={editorRef}
          value={content}
          height="100%"
          extensions={extensions}
          onChange={onChange}
          theme={isDarkTheme ? oneDark : undefined}
          className="h-full"
          basicSetup={{
            lineNumbers: true,
            foldGutter: true,
            dropCursor: false,
            allowMultipleSelections: false,
            indentOnInput: true,
            bracketMatching: true,
            closeBrackets: true,
            autocompletion: true,
            highlightSelectionMatches: false,
            searchKeymap: false
          }}
        />
      </div>
    );
  }
);