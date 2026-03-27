import React, { useState, useEffect, useRef } from 'react';
import { explainError } from '../utils/aiExplainer';

// Minimal markdown renderer (bold, inline code, code blocks, headings)
function renderMarkdown(text) {
  const lines = text.split('\n');
  const elements = [];
  let inCodeBlock = false;
  let codeLines = [];
  let codeLang = '';

  const flushCode = (key) => {
    const code = codeLines.join('\n');
    elements.push(
      <pre key={key} className="rounded-lg p-3 my-2 text-xs overflow-x-auto"
        style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid var(--border)', fontFamily: 'var(--font-mono)', color: '#e2e8f0' }}>
        {codeLang && <div className="text-xs mb-2 opacity-50">{codeLang}</div>}
        <code>{code}</code>
      </pre>
    );
    codeLines = [];
    codeLang = '';
  };

  lines.forEach((line, i) => {
    if (line.startsWith('```')) {
      if (inCodeBlock) {
        flushCode(`code-${i}`);
        inCodeBlock = false;
      } else {
        inCodeBlock = true;
        codeLang = line.slice(3).trim();
      }
      return;
    }
    if (inCodeBlock) { codeLines.push(line); return; }

    // Headings
    if (line.startsWith('### ')) {
      elements.push(<h3 key={i} className="text-sm font-semibold mt-3 mb-1" style={{ color: 'var(--text-primary)' }}>{line.slice(4)}</h3>);
      return;
    }
    if (line.startsWith('## ')) {
      elements.push(<h2 key={i} className="text-sm font-bold mt-3 mb-1" style={{ color: 'var(--text-primary)' }}>{line.slice(3)}</h2>);
      return;
    }
    if (line.startsWith('# ')) {
      elements.push(<h1 key={i} className="text-base font-bold mt-2 mb-1" style={{ color: 'var(--text-primary)' }}>{line.slice(2)}</h1>);
      return;
    }

    // Numbered / bulleted lists
    const listMatch = line.match(/^(\d+\.\s+|\*\s+|-\s+)(.*)/);
    if (listMatch) {
      const content = inlineFormat(listMatch[2], i);
      elements.push(
        <div key={i} className="flex items-start gap-2 text-xs my-0.5" style={{ color: 'var(--text-secondary)' }}>
          <span style={{ color: 'var(--accent)', minWidth: 12 }}>•</span>
          <span>{content}</span>
        </div>
      );
      return;
    }

    if (line.trim() === '') {
      elements.push(<div key={i} className="h-1" />);
      return;
    }

    elements.push(
      <p key={i} className="text-xs leading-5" style={{ color: 'var(--text-secondary)' }}>
        {inlineFormat(line, i)}
      </p>
    );
  });

  if (inCodeBlock && codeLines.length) flushCode('code-last');
  return elements;
}

function inlineFormat(text, key) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('`') && part.endsWith('`'))
      return <code key={i} className="px-1 py-0.5 rounded text-xs" style={{ background: 'rgba(0,0,0,0.4)', color: 'var(--accent-2)', fontFamily: 'var(--font-mono)' }}>{part.slice(1,-1)}</code>;
    if (part.startsWith('**') && part.endsWith('**'))
      return <strong key={i} style={{ color: 'var(--text-primary)' }}>{part.slice(2,-2)}</strong>;
    return part;
  });
}

export default function ErrorExplainer({ error, code }) {
  const [explanation, setExplanation] = useState('');
  const [loading, setLoading]         = useState(false);
  const [collapsed, setCollapsed]     = useState(false);

  const prevErrorRef = useRef(null);

  useEffect(() => {
    if (!error) { setExplanation(''); return; }
    // Don't re-fetch for the same error
    if (prevErrorRef.current === error.message) return;
    prevErrorRef.current = error.message;

    setExplanation('');
    setLoading(true);
    setCollapsed(false);

    let accumulated = '';
    (async () => {
      try {
        for await (const chunk of explainError(error.message, error.stack, code)) {
          accumulated += chunk;
          setExplanation(accumulated);
        }
      } catch (e) {
        setExplanation(`⚠️ Could not reach Gemini API: ${e.message}`);
      } finally {
        setLoading(false);
      }
    })();
  }, [error]);

  if (!error) return null;

  return (
    <div className="flex flex-col animate-fade-in-up"
      style={{ borderTop: '1px solid rgba(239,68,68,0.3)', background: 'var(--bg-panel)', minHeight: collapsed ? 'auto' : 200 }}>

      {/* Panel title bar */}
      <div className="flex items-center justify-between px-4 py-2 shrink-0 cursor-pointer select-none"
        style={{ background: 'rgba(239,68,68,0.06)', borderBottom: collapsed ? 'none' : '1px solid rgba(239,68,68,0.15)' }}
        onClick={() => setCollapsed(c => !c)}>
        <div className="flex items-center gap-2">
          {/* AI badge */}
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-semibold"
            style={{ background: 'linear-gradient(135deg,rgba(124,106,255,0.2),rgba(34,211,238,0.2))', color: 'var(--accent)', border: '1px solid rgba(124,106,255,0.3)' }}>
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </svg>
            AI Explainer
          </div>
          <span className="text-xs font-mono" style={{ color: 'var(--error)' }}>
            {error.message.length > 60 ? error.message.slice(0, 60) + '…' : error.message}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {loading && (
            <span className="text-xs px-2 py-0.5 rounded-full"
              style={{ background: 'rgba(124,106,255,0.15)', color: 'var(--accent)' }}>
              ✦ Thinking…
            </span>
          )}
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
            style={{ color: 'var(--text-muted)', transform: collapsed ? 'rotate(-90deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }}>
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </div>
      </div>

      {/* Content */}
      {!collapsed && (
        <div className="flex-1 overflow-y-auto px-4 py-3">
          {loading && !explanation && (
            <div className="flex flex-col gap-2">
              {[100, 80, 90, 60].map((w, i) => (
                <div key={i} className="h-3 rounded"
                  style={{
                    width: `${w}%`,
                    background: 'linear-gradient(90deg, var(--bg-card) 25%, var(--border) 50%, var(--bg-card) 75%)',
                    backgroundSize: '400px 100%',
                    animation: `shimmer 1.5s infinite linear`,
                  }} />
              ))}
            </div>
          )}

          {explanation && (
            <div className="space-y-1">
              {renderMarkdown(explanation)}
              {loading && (
                <span className="inline-block w-1.5 h-3.5 ml-0.5 align-middle"
                  style={{ background: 'var(--accent)', animation: 'blink 0.8s step-end infinite', borderRadius: 1 }} />
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
