import React, { useEffect, useRef } from 'react';

const levelConfig = {
  log:   { color: 'var(--text-primary)', icon: '›', bg: 'transparent' },
  info:  { color: 'var(--accent-2)',     icon: 'ℹ', bg: 'rgba(34,211,238,0.05)' },
  warn:  { color: 'var(--warn)',         icon: '⚠', bg: 'rgba(245,158,11,0.08)' },
  error: { color: 'var(--error)',        icon: '✖', bg: 'rgba(239,68,68,0.08)' },
};

function MessageRow({ msg, index }) {
  const cfg = levelConfig[msg.kind] || levelConfig.log;
  return (
    <div
      className="flex items-start gap-2 px-4 py-1.5 text-xs font-mono animate-fade-in-up"
      style={{ background: cfg.bg, borderBottom: '1px solid rgba(255,255,255,0.03)', animationDelay: `${index * 20}ms` }}>
      <span className="mt-0.5 text-base leading-none shrink-0" style={{ color: cfg.color, width: 14 }}>{cfg.icon}</span>
      <pre className="whitespace-pre-wrap break-all leading-5" style={{ color: cfg.color, margin: 0 }}>{msg.text}</pre>
    </div>
  );
}

export default function OutputPanel({ messages, elapsed, running }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const errorCount  = messages.filter(m => m.kind === 'error').length;
  const warnCount   = messages.filter(m => m.kind === 'warn').length;

  return (
    <div className="flex flex-col h-full" style={{ background: 'var(--bg-panel)' }}>
      {/* Panel header */}
      <div className="flex items-center justify-between px-4 py-2 shrink-0"
        style={{ borderBottom: '1px solid var(--border)', background: 'var(--bg-secondary)' }}>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <polyline points="4 17 10 11 4 5" /><line x1="12" y1="19" x2="20" y2="19" />
            </svg>
            Output
          </span>
          {errorCount > 0 && (
            <span className="px-1.5 py-0.5 rounded text-xs font-medium" style={{ background: 'rgba(239,68,68,0.15)', color: 'var(--error)' }}>
              {errorCount} error{errorCount > 1 ? 's' : ''}
            </span>
          )}
          {warnCount > 0 && (
            <span className="px-1.5 py-0.5 rounded text-xs font-medium" style={{ background: 'rgba(245,158,11,0.15)', color: 'var(--warn)' }}>
              {warnCount} warn
            </span>
          )}
        </div>
        {elapsed && !running && (
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
            ⏱ {elapsed}ms
          </span>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto">
        {running && (
          <div className="flex items-center gap-2 px-4 py-3 text-xs" style={{ color: 'var(--text-muted)' }}>
            <span style={{ animation: 'spin 1s linear infinite', display: 'inline-block' }}>◌</span>
            Executing…
          </div>
        )}

        {!running && messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full gap-2 text-xs"
            style={{ color: 'var(--text-muted)' }}>
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.4">
              <polyline points="4 17 10 11 4 5" /><line x1="12" y1="19" x2="20" y2="19" />
            </svg>
            <p>Output will appear here</p>
            <p style={{ opacity: 0.6 }}>Press <kbd className="px-1 py-0.5 rounded text-xs" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>Ctrl+Enter</kbd> to run</p>
          </div>
        )}

        {messages.map((msg, i) => (
          <MessageRow key={i} msg={msg} index={i} />
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
