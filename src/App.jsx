import React, { useState, useRef, useCallback, useEffect } from 'react';
import Header from './components/Header';
import Editor from './components/Editor';
import OutputPanel from './components/OutputPanel';
import ErrorExplainer from './components/ErrorExplainer';
import { runCode } from './utils/runCode';
import defaultCode from './utils/defaultCode';
import './index.css';

export default function App() {
  const [code, setCode]           = useState(defaultCode);
  const [messages, setMessages]   = useState([]);
  const [elapsed, setElapsed]     = useState(null);
  const [running, setRunning]     = useState(false);
  const [error, setError]         = useState(null);   // { message, stack }

  // Resizable split state
  const [splitPct, setSplitPct]   = useState(55);   // editor left panel %
  const dragging = useRef(false);
  const containerRef = useRef(null);

  const handleRun = useCallback(async () => {
    if (running) return;
    setRunning(true);
    setMessages([]);
    setElapsed(null);
    setError(null);

    const result = await runCode(code);
    setMessages(result.messages);
    setElapsed(result.elapsed);

    // Surface first error for the AI explainer
    const firstError = result.messages.find(m => m.kind === 'error');
    if (firstError) {
      setError({ message: firstError.text, stack: firstError.stack || null });
    }

    setRunning(false);
  }, [code, running]);

  const handleClear = useCallback(() => {
    setMessages([]);
    setElapsed(null);
    setError(null);
  }, []);

  // Keyboard shortcut: Ctrl+Enter (from outside Monaco)
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        handleRun();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleRun]);

  // Drag-to-resize divider
  const onMouseDown = (e) => {
    e.preventDefault();
    dragging.current = true;
  };
  useEffect(() => {
    const onMove = (e) => {
      if (!dragging.current || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const pct = ((e.clientX - rect.left) / rect.width) * 100;
      setSplitPct(Math.min(80, Math.max(25, pct)));
    };
    const onUp = () => { dragging.current = false; };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, []);

  return (
    <div className="flex flex-col h-screen" style={{ background: 'var(--bg-primary)' }}>
      {/* Header */}
      <Header onRun={handleRun} onClear={handleClear} running={running} />

      {/* Main area */}
      <div ref={containerRef} className="flex flex-1 overflow-hidden">

        {/* ── Left: Editor ── */}
        <div className="flex flex-col overflow-hidden" style={{ width: `${splitPct}%`, minWidth: 200 }}>
          <Editor value={code} onChange={setCode} onRun={handleRun} />
        </div>

        {/* ── Drag divider ── */}
        <div
          onMouseDown={onMouseDown}
          className="flex items-center justify-center shrink-0 cursor-col-resize select-none"
          style={{ width: 5, background: 'var(--border)', transition: 'background 0.15s' }}
          onMouseEnter={e => e.currentTarget.style.background = 'var(--accent)'}
          onMouseLeave={e => e.currentTarget.style.background = 'var(--border)'}
        >
          <div style={{ width: 1, height: 40, background: 'currentColor', opacity: 0.4 }} />
        </div>

        {/* ── Right: Output + AI Explainer ── */}
        <div className="flex flex-col flex-1 overflow-hidden">
          {/* Output panel — takes remaining space, shrinks if ErrorExplainer is open */}
          <div className="flex-1 overflow-hidden" style={{ minHeight: 80 }}>
            <OutputPanel messages={messages} elapsed={elapsed} running={running} />
          </div>

          {/* AI Error Explainer — conditional, up to 45% height */}
          {error && (
            <div style={{ maxHeight: '45%', overflowY: 'auto', flexShrink: 0 }}>
              <ErrorExplainer error={error} code={code} />
            </div>
          )}
        </div>
      </div>

      {/* ── Bottom status bar ── */}
      <div
        className="flex items-center justify-between px-6 shrink-0"
        style={{
          height: 28,
          background: 'var(--bg-secondary)',
          borderTop: '1px solid var(--border)',
          fontSize: 11,
          color: 'var(--text-muted)',
        }}
      >
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5">
            <span
              className="inline-block w-1.5 h-1.5 rounded-full"
              style={{
                background: running ? 'var(--warn)' : 'var(--success)',
                boxShadow: running ? '0 0 4px var(--warn)' : '0 0 4px var(--success)',
              }}
            />
            {running ? 'Running' : 'Ready'}
          </span>
          {messages.length > 0 && !running && (
            <>
              <span style={{ opacity: 0.3 }}>·</span>
              <span>{messages.length} output {messages.length !== 1 ? 'lines' : 'line'}</span>
            </>
          )}
          {elapsed && !running && (
            <>
              <span style={{ opacity: 0.3 }}>·</span>
              <span>⏱ {elapsed}ms</span>
            </>
          )}
        </div>
        <span style={{ opacity: 0.45, fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.04em' }}>
          Monaco · Gemini AI
        </span>
      </div>
    </div>
  );
}
