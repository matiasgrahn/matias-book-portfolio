import React, { useEffect, useRef, useState } from 'react';
import recording from '../data/modbus_combined_data.csv?raw';
import '../styles/modbus.css';

// Register order follows logger.py; the API uses the SQL column names.
const channels = [
  { name: 'Temperature', key: 'Lampotila', min: 20, max: 80, unit: '°C' },
  { name: 'Pressure', key: 'Paine', min: 950, max: 1050, dial: true },
  { name: 'Flow', key: 'Virtaus', min: 10, max: 60 },
  { name: 'Pump', key: 'Pumppu', min: 0, max: 1, binary: true },
  { name: 'Valve', key: 'Venttiili', min: 0, max: 100, unit: '%' },
  { name: 'Speed', key: 'Kierrokset', min: 1000, max: 3000, dial: true, unit: 'rpm' },
  { name: 'Power', key: 'Teho', min: 200, max: 800 },
  { name: 'Voltage', key: 'Jannite', min: 220, max: 240, unit: 'V' },
];

function sample(timestamp, values) {
  if (!timestamp || values.length !== channels.length ||
      values.some(value => value == null || value === '' || !Number.isFinite(Number(value)))) {
    throw new Error('Incomplete Modbus reading');
  }
  // SQL and CSV both store the logger's wall clock; avoid applying a second timezone offset.
  return { time: timestamp.slice(0, 19).replace('T', ' '), values: values.map(Number) };
}

const recorded = recording.trim().split(/\r?\n/).slice(1).map(line => {
  const [time, ...values] = line.split(',');
  return sample(time, values);
});

function useLocalReadings(enabled) {
  const [result, setResult] = useState({ rows: [], status: 'Connecting…' });
  useEffect(() => {
    if (!enabled) return;
    let stopped = false;
    let timer;
    let lastId;
    let lastChange = 0;
    let request;
    async function refresh() {
      request = new AbortController();
      const timeout = setTimeout(() => request.abort(), 8000);
      try {
        const response = await fetch('http://127.0.0.1:3000/api/modbus', {
          cache: 'no-store', signal: request.signal,
        });
        if (!response.ok) throw new Error('SQL unavailable');
        const data = await response.json();
        if (stopped) return;
        const rows = data.map(row => sample(row.Aikaleima, channels.map(({ key }) => row[key])));
        const id = data.at(-1)?.ID ?? data.at(-1)?.Aikaleima;
        if (lastId != null && id !== lastId) lastChange = Date.now();
        lastId = id;
        const updating = lastChange && Date.now() - lastChange < 15000;
        setResult({ rows, status: !rows.length ? 'No readings' : updating ? 'Receiving data' : 'Waiting for new data' });
      } catch {
        if (!stopped) setResult({ rows: [], status: 'Connection unavailable' });
      } finally {
        clearTimeout(timeout);
        if (!stopped) timer = setTimeout(refresh, 5000);
      }
    }
    refresh();
    return () => { stopped = true; clearTimeout(timer); request.abort(); };
  }, [enabled]);
  return result;
}

function display(channel, value) {
  if (channel.binary) return value ? 'ON' : 'OFF';
  return <>{value} <small>{channel.unit}</small></>;
}

function Dial({ fraction }) {
  return (
    <svg className="mb-dial" viewBox="0 0 52 32" aria-hidden="true">
      <path d="M4 27 A22 22 0 0 1 48 27" fill="none" stroke="#587180" strokeWidth="4" />
      {Array.from({ length: 9 }, (_, i) => <path key={i} d="M26 3v6" stroke="#a9b9be" transform={`rotate(${i * 22.5 - 90} 26 27)`} />)}
      <path d="M26 27V10" stroke="#ffb16c" strokeWidth="2.5" strokeLinecap="round" transform={`rotate(${fraction * 180 - 90} 26 27)`} />
      <circle cx="26" cy="27" r="3" fill="#ffb16c" />
    </svg>
  );
}

function Trend({ rows, index, register }) {
  const channel = channels[register];
  const values = rows.map(row => row.values[register]);
  const low = Math.min(channel.min, ...values);
  const high = Math.max(channel.max, ...values);
  // The logger can be stopped between sessions. Space by sample, not elapsed time.
  const x = i => rows.length === 1 ? 300 : i * 600 / (rows.length - 1);
  const y = value => 130 * (high - value) / (high - low);
  const path = values.map((value, i) => i && channel.binary
    ? `H${x(i)} V${y(value)}`
    : `${i ? 'L' : 'M'}${x(i)} ${y(value)}`).join(' ');
  return (
    <div className="mb-trend">
      <div className="mb-scale"><span>{channel.binary ? 'ON' : high}</span>{!channel.binary && <span>{(high + low) / 2}</span>}<span>{channel.binary ? 'OFF' : low}</span></div>
      <div className="mb-grid">
        <svg viewBox="0 0 600 130" preserveAspectRatio="none" role="img" aria-label={`${channel.name} over ${rows.length} samples`}>
          <defs><linearGradient id="mb-fill" x1="0" x2="0" y1="0" y2="1"><stop stopColor="#f39a55" stopOpacity=".3" /><stop offset="1" stopColor="#f39a55" stopOpacity="0" /></linearGradient></defs>
          <path d={`${path} L${x(rows.length - 1)} 130 L${x(0)} 130Z`} fill="url(#mb-fill)" />
          <path d={path} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          <path d={`M${x(index)} 0V130`} stroke="#ffe0bf" strokeDasharray="3 4" />
        </svg>
        <i style={{ left: `${x(index) / 6}%`, top: `${y(values[index]) / 1.3}%` }} />
      </div>
      <div className="mb-axis"><span>Sample 1</span><span>{rows.length} samples</span></div>
    </div>
  );
}

function Measurements({ live, register, onRegister, onReplay }) {
  const { rows: latest, status } = useLocalReadings(live);
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(10);
  const rows = live ? latest : recorded;
  const index = live ? rows.length - 1 : position;
  const channel = channels[register];
  const row = rows[index];

  useEffect(() => {
    if (!playing) return;
    const interval = setInterval(() => setPosition(i => (i + 1) % recorded.length), 1250);
    return () => clearInterval(interval);
  }, [playing]);

  if (!row) return (
    <div className="mb-empty" role="status">
      <strong>{status}</strong>
      <p>Local SQL Server · Checking every 5 seconds</p>
      <button type="button" onClick={onReplay}>Use recorded demo</button>
    </div>
  );

  return (
    <>
      <div className="mb-plot">
        <div className="mb-row">
          <div>
            <span className="mb-caption">{channel.name} · REG {register}</span>
            <strong className="mb-value">{display(channel, row.values[register])}</strong>
          </div>
          <div className="mb-time">
            <span role="status">{live ? status : 'Recorded demo'}</span>
            <time>{row.time}</time>
          </div>
        </div>
        <Trend rows={rows} index={index} register={register} />
      </div>
      <div className="mb-channels" role="group" aria-label="Select register to chart">
        {channels.map((item, i) => {
          const value = row.values[i];
          const fraction = Math.max(0, Math.min(1, (value - item.min) / (item.max - item.min)));
          return (
            <button type="button" key={item.key} aria-pressed={i === register} onClick={() => onRegister(i)}>
              <span className="mb-caption">{item.name}</span>
              <span className="mb-reading">{display(item, value)}</span>
              {item.dial && <Dial fraction={fraction} />}
              <span className="mb-track"><i style={{ width: `${100 * fraction}%` }} /></span>
            </button>
          );
        })}
      </div>
      {!live && (
        <div className="mb-controls">
          <button type="button" onClick={() => setPlaying(!playing)}>{playing ? 'Ⅱ Pause' : '▶ Play'}</button>
          <input type="range" min="0" max={rows.length - 1} value={index} aria-label="Recorded sample" aria-valuetext={row.time}
            onChange={event => { setPlaying(false); setPosition(event.target.valueAsNumber); }} />
          <output>{index + 1} / {rows.length}</output>
        </div>
      )}
      <footer className="mb-row"><span>MODBUS TCP · REG 0–7</span><span>{live ? 'LOCAL SQL · 5 S REFRESH' : 'PYTHON LOG · SIMULATED DATA'}</span></footer>
    </>
  );
}

export default function ModbusMonitor({ local, onClose }) {
  const dialog = useRef(null);
  const [live, setLive] = useState(false);
  const [register, setRegister] = useState(0);
  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);
  return (
    <dialog ref={dialog} className="mb-monitor" aria-labelledby="mb-title"
      onCancel={onClose} onClick={event => { if (event.target === event.currentTarget) onClose(); }}
      onKeyDown={event => { if (event.key === 'Escape') { event.preventDefault(); onClose(); } }}>
      <div className="mb-body">
        <header className="mb-row">
          <div><span className="mb-kicker">FIELD NOTES · PROJECTS / 05</span><h2 id="mb-title">Modbus Monitor</h2></div>
          <button type="button" className="mb-close" aria-label="Close monitor" onClick={onClose}>×</button>
        </header>
        {local && <div className="mb-modes" role="group" aria-label="Data source">
          <button type="button" aria-pressed={!live} onClick={() => setLive(false)}>Recorded demo</button>
          <button type="button" aria-pressed={live} onClick={() => setLive(true)}>Live SQL</button>
        </div>}
        <Measurements key={live ? 'live' : 'demo'} live={live} register={register} onRegister={setRegister} onReplay={() => setLive(false)} />
      </div>
    </dialog>
  );
}
