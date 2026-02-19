import { useMemo, useEffect, useCallback } from 'react';
import { useAppStore } from '@/store/appStore';

export function SandboxCanvas() {
  const generatedHtml = useAppStore(s => s.generatedHtml);
  const parsedData = useAppStore(s => s.parsedData);
  const appendMessage = useAppStore(s => s.appendMessage);

  // Listen for postMessage errors from the iframe
  const handleMessage = useCallback(
    (event: MessageEvent) => {
      if (event.data?.type === 'sandbox-error') {
        appendMessage({
          id: `err-${Date.now()}`,
          type: 'error',
          timestamp: Date.now(),
          content: `Canvas error: ${event.data.message}`,
        });
      }
    },
    [appendMessage],
  );

  useEffect(() => {
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [handleMessage]);

  const srcdoc = useMemo(() => {
    if (!generatedHtml) return '';

    const serializedData = parsedData ? JSON.stringify(parsedData.rows) : '[]';

    return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <script>window.DATA = ${serializedData};</script>
  <script src="https://cdn.jsdelivr.net/npm/chart.js@4"></script>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: #1a1a2e;
      color: #e0e0e0;
      padding: 16px;
    }
    table { border-collapse: collapse; width: 100%; }
    th, td { border: 1px solid #333; padding: 8px 12px; text-align: left; }
    th { background: #252540; }
    tr:nth-child(even) { background: #1e1e35; }
  </style>
  <script>
    window.onerror = function(msg, url, line) {
      parent.postMessage({ type: 'sandbox-error', message: msg + ' (line ' + line + ')' }, '*');
      return true;
    };
  </script>
</head>
<body>
${generatedHtml}
</body>
</html>`;
  }, [generatedHtml, parsedData]);

  if (!generatedHtml) return null;

  return (
    <iframe
      srcDoc={srcdoc}
      sandbox='allow-scripts'
      className='h-full w-full border-0'
      title='Canvas'
    />
  );
}
