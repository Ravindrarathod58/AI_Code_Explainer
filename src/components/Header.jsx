import React from 'react';

export default function Header({ onRun, onClear, running }) {
  return (
    <header
      className="flex items-center justify-between shrink-0"
      style={{
        height: 56,
        padding: '0 24px',
        background: 'var(--bg-secondary)',
        borderBottom: '1px solid var(--border)',
      }}
    >
      {/* ── Left: Logo ── */}
      <div className="flex items-center gap-3">
        <div
          style={{
            width: 30,
            height: 30,
            borderRadius: 8,
            background: 'linear-gradient(135deg, var(--accent), var(--accent-2))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="16 18 22 12 16 6" />
            <polyline points="8 6 2 12 8 18" />
          </svg>
        </div>

        <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', letterSpacing: '-0.01em' }}>
          JS Compiler
        </span>

        {/* Thin divider */}
        <span style={{ width: 1, height: 18, background: 'var(--border)', display: 'block', opacity: 0.6 }} />

        <span style={{
          fontSize: 11,
          fontFamily: 'var(--font-mono)',
          fontWeight: 500,
          color: 'var(--accent)',
          background: 'rgba(124,106,255,0.1)',
          border: '1px solid rgba(124,106,255,0.22)',
          padding: '3px 9px',
          borderRadius: 5,
          letterSpacing: '0.01em',
        }}>
          JavaScript
        </span>
      </div>

      {/* ── Right: Actions ── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>

        {/* Keyboard hint — separated visually */}
        <span style={{
          fontSize: 11,
          color: 'var(--text-muted)',
          marginRight: 6,
          display: 'flex',
          alignItems: 'center',
          gap: 5,
        }} className="hidden md:flex">
          <kbd style={{
            padding: '3px 7px',
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid var(--border)',
            borderRadius: 5,
            fontFamily: 'var(--font-mono)',
            fontSize: 11,
            color: 'var(--text-secondary)',
            lineHeight: 1.4,
          }}>
            Ctrl+Enter
          </kbd>
          <span>to run</span>
        </span>

        {/* Vertical rule before buttons */}
        <span style={{ width: 1, height: 22, background: 'var(--border)', display: 'block' }} className="hidden md:block" />

        {/* Clear button */}
        <button
          id="clear-btn"
          onClick={onClear}
          disabled={running}
          title="Clear output"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            height: 36,
            padding: '0 14px',
            borderRadius: 8,
            border: '1px solid var(--border)',
            background: 'var(--bg-card)',
            color: 'var(--text-secondary)',
            fontSize: 12,
            fontWeight: 500,
            cursor: 'pointer',
            transition: 'opacity 0.15s, transform 0.1s',
            fontFamily: 'var(--font-sans)',
          }}
          onMouseEnter={e => e.currentTarget.style.opacity = '0.75'}
          onMouseLeave={e => e.currentTarget.style.opacity = '1'}
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" />
          </svg>
          Clear
        </button>

        {/* Run button */}
        <button
          id="run-btn"
          onClick={onRun}
          disabled={running}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            height: 36,
            padding: '0 20px',
            borderRadius: 8,
            border: 'none',
            background: running
              ? 'var(--bg-card)'
              : 'linear-gradient(135deg, #7c6aff, #5b4dd6)',
            color: 'white',
            fontSize: 13,
            fontWeight: 600,
            cursor: running ? 'default' : 'pointer',
            boxShadow: running ? 'none' : '0 0 0 1px rgba(124,106,255,0.4), 0 4px 20px rgba(124,106,255,0.35)',
            transition: 'all 0.15s',
            letterSpacing: '0.02em',
            fontFamily: 'var(--font-sans)',
            opacity: running ? 0.6 : 1,
          }}
        >
          {running ? (
            <>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
                style={{ animation: 'spin 0.9s linear infinite' }}>
                <circle cx="12" cy="12" r="10" strokeOpacity="0.2" />
                <path d="M12 2a10 10 0 0 1 10 10" />
              </svg>
              Running…
            </>
          ) : (
            <>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                <polygon points="5,3 19,12 5,21" />
              </svg>
              Run
            </>
          )}
        </button>
      </div>
    </header>
  );
}
