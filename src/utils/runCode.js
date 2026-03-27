/**
 * runCode.js
 * Executes user JavaScript safely inside a sandboxed iframe.
 * Captures console.log / warn / error / info output and runtime errors via postMessage.
 */

export function runCode(code) {
  return new Promise((resolve) => {
    const messages = [];
    const startTime = performance.now();

    const iframeHTML = `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"></head>
<body>
<script>
  (function() {
    const _log = (type, args) => {
      const serialized = args.map(a => {
        try {
          if (typeof a === 'object' && a !== null) return JSON.stringify(a, null, 2);
          return String(a);
        } catch(e) { return '[Circular]'; }
      });
      window.parent.postMessage({ type: 'console', level: type, args: serialized }, '*');
    };

    console.log   = (...args) => _log('log',   args);
    console.warn  = (...args) => _log('warn',  args);
    console.error = (...args) => _log('error', args);
    console.info  = (...args) => _log('info',  args);

    window.onerror = (msg, src, line, col, err) => {
      window.parent.postMessage({
        type: 'error',
        message: msg,
        line,
        col,
        stack: err ? err.stack : null,
      }, '*');
      return true;
    };

    window.onunhandledrejection = (evt) => {
      const reason = evt.reason;
      window.parent.postMessage({
        type: 'error',
        message: reason instanceof Error ? reason.message : String(reason),
        stack: reason instanceof Error ? reason.stack : null,
      }, '*');
    };

    try {
      eval(${JSON.stringify(code)});
    } catch(e) {
      window.parent.postMessage({
        type: 'error',
        message: e.message,
        stack: e.stack,
      }, '*');
    }

    // Signal done
    window.parent.postMessage({ type: 'done' }, '*');
  })();
<\/script>
</body>
</html>`;

    const iframe = document.createElement('iframe');
    iframe.style.display = 'none';
    iframe.sandbox = 'allow-scripts';
    document.body.appendChild(iframe);

    let finished = false;

    const cleanup = () => {
      if (finished) return;
      finished = true;
      window.removeEventListener('message', handler);
      try { document.body.removeChild(iframe); } catch {}
      const elapsed = (performance.now() - startTime).toFixed(1);
      resolve({ messages, elapsed });
    };

    const handler = (evt) => {
      if (evt.source !== iframe.contentWindow) return;
      const { type, level, args, message, stack } = evt.data;
      if (type === 'console') {
        messages.push({ kind: level, text: args.join(' ') });
      } else if (type === 'error') {
        messages.push({ kind: 'error', text: message, stack });
      } else if (type === 'done') {
        cleanup();
      }
    };

    window.addEventListener('message', handler);

    // Safety timeout
    const timer = setTimeout(cleanup, 10000);

    iframe.srcdoc = iframeHTML;

    // Extend cleanup to also clear the timer
    const originalCleanup = cleanup;
    Object.defineProperty(window, '_cleanupTimer_' + Date.now(), {
      value: () => clearTimeout(timer),
    });

    iframe.onload = () => {
      // iframe loaded — messages will arrive via postMessage
    };
  });
}
