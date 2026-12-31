import React, { useEffect, useRef, useState } from 'react';
import '../styles/diagnostics.css';

const checks = [
  ['disk', 'Free disk space', 'M3 13 6 5h12l3 8v6H3zM3 13h18M6 16h1m2 0h1'],
  ['updates', 'Windows Update', 'M3 9a9 9 0 0 1 16-3l2 3m0-6v6h-6M21 15a9 9 0 0 1-16 3l-2-3m0 6v-6h6'],
  ['network', 'Network', 'M8 2h8v6H8zM12 8v4M5 16v-4h14v4M2 16h6v5H2zm14 0h6v5h-6z'],
  ['software', 'Required apps', 'M12 2 3 6v5q0 7 9 11 9-4 9-11V6zM8 12l3 3 5-6'],
];

const examples = {
  healthy: { free: 184, pending: 0, days: 3 },
  review: { free: 12, pending: 3, days: 18 },
};
const labels = { ok: 'OK', review: 'Review', unknown: 'Unknown' };

function DemoReport({ example }) {
  const { free, pending, days } = example;
  const percent = Math.round(free / 512 * 100);
  const results = [
    [free < 20 ? 'review' : 'ok', free + ' GB', percent + '% free of 512 GB'],
    [pending ? 'review' : 'ok', pending ? pending + ' pending' : 'Up to date', pending ? 'Review available updates' : 'No updates pending'],
    ['ok', 'Reply received', 'Ping check passed'],
    ['ok', 'Found', 'Required entries detected'],
  ];
  return (
    <>
      <Report results={results} percent={percent} />
      <details className="ps-output">
        <summary><b>&gt;_</b> PowerShell output · simulated</summary>
        <pre>{results.map(([state, value], i) => '[' + labels[state] + '] ' + checks[i][1] + ': ' + value).join('\n')}</pre>
      </details>
      <footer className="mb-row"><span>UPTIME · {days} DAYS</span><span>SIMULATED DATA ONLY</span></footer>
    </>
  );
}

function LiveReport() {
  const [results, setResults] = useState(null);
  const [message, setMessage] = useState('Checking local service…');
  const [refresh, setRefresh] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    let active = true;
    async function readSummary() {
      try {
        const response = await fetch('http://127.0.0.1:3000/api/diagnostics-summary', {
          cache: 'no-store', signal: controller.signal,
        });
        if (response.status === 204) {
          if (active) setMessage('No local reports available.');
          return;
        }
        if (!response.ok) throw new Error();
        const data = await response.json();
        // Only fixed labels may be rendered. Never display server strings or errors.
        const safe = checks.map(([key]) => {
          const state = ['ok', 'review', 'unknown'].includes(data[key]) ? data[key] : 'unknown';
          return [state, labels[state], ''];
        });
        if (active) setResults(safe);
      } catch {
        if (active) setMessage('Summary unavailable. Start the local portfolio service and try again.');
      } finally {
        clearTimeout(timeout);
      }
    }
    readSummary();
    return () => { active = false; clearTimeout(timeout); controller.abort(); };
  }, [refresh]);

  return (
    <>
      {results ? <Report results={results} /> : <p className="ps-message" role="status">{message}</p>}
      <footer className="mb-row">
        <span>LAST SAVED REPORT · STATUS ONLY</span>
        <button type="button" onClick={() => {
          setResults(null);
          setMessage('Checking local service…');
          setRefresh(n => n + 1);
        }}>Refresh</button>
      </footer>
    </>
  );
}

function Report({ results, percent }) {
  const demo = percent !== undefined;
  const passed = results.filter(([state]) => state === 'ok').length;
  const review = results.some(([state]) => state === 'review');
  const title = passed === checks.length ? 'All checks passed' : review ? 'Review recommended' : 'Incomplete report';
  return (
    <div className={passed === checks.length ? 'ps-report' : 'ps-report ps-review'}>
      <div className="ps-summary" role="status">
        <div className="ps-dial">
          <svg viewBox="0 0 100 100" aria-hidden="true">
            <circle cx="50" cy="50" r="44" />
            <circle cx="50" cy="50" r="44" pathLength="100" strokeDasharray={`${100 * passed / checks.length} 100`} />
          </svg>
          <strong>{passed}<small> / {checks.length}</small></strong>
        </div>
        <div>
          <span className="mb-kicker">WINDOWS · SYSTEM CHECK</span>
          <h3>{title}</h3>
          <p>{demo ? (review ? 'Free up disk space and review pending updates.' : 'All four example checks passed.') : 'Device details and measurements are hidden.'}</p>
        </div>
      </div>
      <div className="ps-checks">
        {checks.map(([key, name, icon], i) => {
          const [state, value, note] = results[i];
          return (
            <div key={key} className={state === 'ok' ? '' : 'ps-flag'}>
              <span><svg viewBox="0 0 24 24" aria-hidden="true"><path d={icon} /></svg>{name}</span>
              <strong>{value}</strong>
              {demo && key === 'disk' && <div className="ps-bar"><i style={{ width: percent + '%' }} /></div>}
              {note && <small>{note}</small>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function Diagnostics({ local, onClose }) {
  const dialog = useRef(null);
  const [mode, setMode] = useState('healthy');
  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);
  return (
    <dialog ref={dialog} className="mb-monitor ps-panel" aria-labelledby="ps-title" onCancel={onClose}
      onClick={event => { if (event.target === event.currentTarget) onClose(); }}
      onKeyDown={event => { if (event.key === 'Escape') { event.preventDefault(); onClose(); } }}>
      <div className="mb-body">
        <header className="mb-row">
          <div><span className="mb-kicker">FIELD NOTES · PROJECTS / 06</span><h2 id="ps-title">PowerShell Diagnostics</h2></div>
          <button type="button" className="mb-close" aria-label="Close diagnostics" onClick={onClose}>×</button>
        </header>
        <div className="mb-modes" role="group" aria-label="Report source">
          <button type="button" aria-pressed={mode === 'healthy'} onClick={() => setMode('healthy')}>Healthy demo</button>
          <button type="button" aria-pressed={mode === 'review'} onClick={() => setMode('review')}>Needs attention</button>
          {local && <button type="button" aria-pressed={mode === 'live'} onClick={() => setMode('live')}>Live SQL</button>}
        </div>
        {mode === 'live' ? <LiveReport /> : <DemoReport example={examples[mode]} />}
      </div>
    </dialog>
  );
}
