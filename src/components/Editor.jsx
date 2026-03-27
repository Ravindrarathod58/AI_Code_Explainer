import React, { useRef, useEffect } from 'react';
import MonacoEditor from '@monaco-editor/react';
import { emmetJSX } from 'emmet-monaco-es';

export default function Editor({ value, onChange, onRun }) {
  const monacoRef = useRef(null);

  const handleMount = (editor, monaco) => {
    monacoRef.current = { editor, monaco };

    // Enable Emmet for JSX/JS
    emmetJSX(monaco, ['javascript', 'typescript']);

    // Ctrl+Enter → Run
    editor.addCommand(
      monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter,
      () => onRun && onRun()
    );
    // dfhihriuhdruigheruihui
    // Focus editor
    editor.focus();
  };

  return (
    <div className="flex flex-col h-full" style={{ background: 'var(--bg-panel)' }}>
      {/* Editor tab bar */}
      <div className="flex items-center gap-0 px-2 pt-2" style={{ borderBottom: '1px solid var(--border)' }}>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-t-md text-xs font-mono"
          style={{ background: 'var(--bg-primary)', color: 'var(--text-primary)', borderTop: '2px solid var(--accent)', border: '1px solid var(--border)', borderBottom: 'none' }}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
          </svg>
          main.js
        </div>
      </div>

      {/* Monaco Editor */}
      <div className="flex-1 overflow-hidden">
        <MonacoEditor
          height="100%"
          language="javascript"
          theme="vs-dark"
          value={value}
          onChange={onChange}
          onMount={handleMount}
          options={{
            fontSize: 14,
            fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
            fontLigatures: true,
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            padding: { top: 16, bottom: 16 },
            lineNumbersMinChars: 3,
            renderLineHighlight: 'gutter',
            smoothScrolling: true,
            cursorBlinking: 'smooth',
            cursorSmoothCaretAnimation: 'on',
            folding: true,
            bracketPairColorization: { enabled: true },
            formatOnPaste: true,
            tabSize: 2,
            wordWrap: 'on',
            suggest: {
              showSnippets: true,
            },
            quickSuggestions: {
              other: true,
              comments: false,
              strings: false,
            },
          }}
        />
      </div>

      {/* Status bar */}
      <div className="flex items-center justify-between px-4 py-1 text-xs"
        style={{ background: 'var(--bg-secondary)', borderTop: '1px solid var(--border)', color: 'var(--text-muted)' }}>
        <span>JavaScript · UTF-8</span>
        <span>Emmet enabled · Ctrl+Enter to run</span>
      </div>
    </div>
  );
}
