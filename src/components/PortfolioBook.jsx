import React, { useCallback, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import HTMLFlipBook from 'react-pageflip';
import { ForwardBookPage } from './PageContent.jsx';
import { archivedProjects, bookPages, chatDemos, pageCount, portfolioAssets, portfolioPages } from '../data/portfolio.js';

const localHost = () => ['localhost', '127.0.0.1'].includes(window.location.hostname);
const CORNER_PREVIEW_SIZE = 28;
const BOOK_CONTROL_SELECTOR = 'a, button, input, textarea, select, label, [contenteditable], [role="button"]';
const MOBILE_BOOK_QUERY = '(max-width: 820px), (max-width: 1024px) and (max-height: 520px)';

function turnBookPage(book, direction) {
  if (!book) return;
  const settings = book.getSettings();
  const disableFlipByClick = settings.disableFlipByClick;
  // PageFlip also applies its click-corner guard to flipPrev(), whose portrait
  // coordinates are outside those corners. Explicit navigation must bypass it.
  settings.disableFlipByClick = false;
  try {
    if (direction === 'previous') book.flipPrev();
    else book.flipNext();
  } finally {
    settings.disableFlipByClick = disableFlipByClick;
  }
}

function readBookLayout() {
  const mobile = window.matchMedia(MOBILE_BOOK_QUERY).matches;
  if (!mobile) return { mobile: false, width: 480, height: 650 };
  const style = getComputedStyle(document.documentElement);
  const inset = (side) => Number.parseFloat(style.getPropertyValue(`--safe-${side}`)) || 0;
  return {
    mobile: true,
    width: Math.min(520, Math.max(240, window.innerWidth - Math.max(12, inset('left')) - Math.max(12, inset('right')))),
    height: Math.max(220, Math.min(900, window.innerHeight - 176 - inset('top') - inset('bottom'))),
  };
}

function Header({ onHome, onContents, contentsOpen }) {
  return (
    <header className="topbar">
      <a className="brand-lockup" href="#home" onClick={(event) => { event.preventDefault(); onHome(); }} aria-label="Matias Grahn portfolio home">
        <span className="brand-gear">⚙</span>
        <span className="brand-name">MATIAS GRAHN <i /> PORTFOLIO</span>
      </a>
      <nav className="topnav" aria-label="Portfolio navigation">
        <button type="button" onClick={onHome}><span aria-hidden="true">⌂</span> Home</button>
        <button type="button" className={contentsOpen ? 'selected' : ''} onClick={onContents} aria-expanded={contentsOpen}>
          <span aria-hidden="true">▤</span> Contents
        </button>
        <a href={portfolioAssets.cvEn} target="_blank" rel="noreferrer" download><span aria-hidden="true">⇩</span> Download CV</a>
      </nav>
    </header>
  );
}

function ThumbnailRail({ currentPage, onSelect }) {
  return (
    <aside className="thumbnail-rail" aria-label="Page previews">
      <div className="thumbnail-track">
        {portfolioPages.map((page, index) => (
          <button className={`thumbnail-card ${currentPage === index ? 'active' : ''}`} key={`${page.title}-${index}`} onClick={() => onSelect(index)} type="button" aria-label={index ? `Go to page ${index}: ${page.title}` : 'Front cover'}>
            <span className={`thumbnail-preview thumbnail-${page.type}`}>
              {page.type === 'cover' ? <b>MG</b> : <><i>{page.folio}</i><strong>{page.title}</strong><em /></>}
            </span>
            <span className="thumbnail-number">{page.folio}</span>
          </button>
        ))}
      </div>
      <span className="rail-caret" aria-hidden="true">⌄</span>
    </aside>
  );
}

function ContentsDrawer({ onSelect, onClose, currentPage }) {
  return (
    <div className="contents-shade" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="contents-drawer" role="dialog" aria-modal="true" aria-labelledby="contents-title">
        <div className="drawer-heading"><div><span className="paper-eyebrow">FIELD INDEX · 2026</span><h2 id="contents-title">Contents</h2></div><button type="button" onClick={onClose} aria-label="Close contents">×</button></div>
        <ol>
          {portfolioPages.map((page, index) => (
            <li key={`${page.title}-${index}`}>
              <button type="button" className={currentPage === index ? 'current' : ''} onClick={() => onSelect(index)}>
                <span>{page.folio}</span><strong>{page.title}</strong><i>↗</i>
              </button>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}

function PageControls({ currentPage, onPrevious, onNext, onAssistant }) {
  return (
    <>
      <button className="edge-control edge-previous" onClick={onPrevious} type="button" aria-label="Previous page">‹</button>
      <button className="edge-control edge-next" onClick={onNext} type="button" aria-label="Next page">›</button>
      <footer className="book-controls">
        <div className="page-pager">
          <button type="button" aria-label="Previous page" onClick={onPrevious}>‹</button>
          <span>{currentPage ? <>{currentPage} <i>/</i> {pageCount}</> : 'Cover'}</span>
          <button type="button" aria-label="Next page" onClick={onNext}>›</button>
        </div>
        <button className="assistant-fab" type="button" onClick={onAssistant} aria-label="Open Matias AI assistant"><span aria-hidden="true">✳</span><small>ASK MATIAS</small></button>
      </footer>
    </>
  );
}

function ProjectArchive({ trigger, onClose }) {
  const dialogRef = useRef(null);
  const animationRef = useRef(null);

  React.useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const from = trigger.getBoundingClientRect();
      const to = dialog.getBoundingClientRect();
      const dx = from.left + from.width / 2 - to.left - to.width / 2;
      const dy = from.top + from.height / 2 - to.top - to.height / 2;
      animationRef.current = dialog.animate([
        { transform: `translate(${dx}px, ${dy}px) rotate(-3deg) scale(${from.width / to.width}, ${from.height / to.height})` },
        { transform: 'none' },
      ], { duration: 330, easing: 'ease-out' });
    }
    return () => {
      animationRef.current?.cancel();
      dialog.close();
      trigger.focus({ preventScroll: true });
    };
  }, [trigger]);

  function dismiss() {
    const animation = animationRef.current;
    if (!animation) return onClose();
    if (animation.playbackRate < 0) return;
    animation.onfinish = onClose;
    animation.reverse();
  }

  return (
    <dialog className="archive-dialog" ref={dialogRef} aria-labelledby="archive-title"
      onKeyDown={(event) => {
        if (event.key === 'Escape') { event.preventDefault(); dismiss(); }
      }}
      onCancel={(event) => { event.preventDefault(); dismiss(); }}
      onClick={(event) => { if (event.target === event.currentTarget) dismiss(); }}>
      <div className="archive-panel">
        <header>
          <h2 id="archive-title">Project Archive</h2>
          <button type="button" aria-label="Close archive" onClick={dismiss}>×</button>
        </header>
        <div className="archive-cards">
          {archivedProjects.map((project, index) => (
            <a key={project.link} href={project.link} target="_blank" rel="noreferrer"
              className="archive-card" style={{ '--order': index }}>
              <span className={`project-sketch sketch-${project.sketch}`} aria-hidden="true" />
              <span className="archive-copy"><strong>{project.title}</strong>{project.description}</span>
              <span className="archive-link">GitHub ↗</span>
            </a>
          ))}
        </div>
      </div>
    </dialog>
  );
}

function Modal({ title, onClose, children, className = '' }) {
  React.useEffect(() => {
    const onKeyDown = (event) => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className={`book-modal ${className}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-head"><span className="paper-eyebrow">PORTFOLIO ARCHIVE</span><button type="button" onClick={onClose} aria-label="Close dialog">×</button></div>
        <h2>{title}</h2>
        {children}
      </section>
    </div>
  );
}

function Assistant({ onClose, onOpenDemo }) {
  const overlayRef = useRef(null);
  const messagesRef = useRef(null);
  const [messages, setMessages] = useState([{ role: 'bot', text: 'Hi, I’m Matias AI assistant. How can I help?' }]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const prompts = [
    ['skills', 'Strongest skills?', 'Skills'],
    ['cloud', 'Hybrid Cloud project?', 'Hybrid Cloud'],
    ['architecture', 'How does this AI work?', 'How it works'],
  ];

  React.useEffect(() => {
    const viewport = window.visualViewport;
    let frame;
    const syncViewport = () => {
      const height = viewport?.height ?? window.innerHeight;
      const overlay = overlayRef.current;
      if (!overlay) return;
      overlay.style.setProperty('--assistant-view-height', `${height}px`);
      overlay.style.setProperty('--assistant-view-top', `${viewport?.offsetTop ?? 0}px`);
      overlay.dataset.compact = String(height < 480);
      overlay.dataset.tight = String(height < 300);
      if (overlay.contains(document.activeElement)) {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          if (messagesRef.current) messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
        });
      }
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    syncViewport();
    viewport?.addEventListener('resize', syncViewport);
    viewport?.addEventListener('scroll', syncViewport);
    window.addEventListener('resize', syncViewport);
    return () => {
      cancelAnimationFrame(frame);
      viewport?.removeEventListener('resize', syncViewport);
      viewport?.removeEventListener('scroll', syncViewport);
      window.removeEventListener('resize', syncViewport);
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  React.useEffect(() => {
    if (messagesRef.current) messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
  }, [messages]);

  const replyWithDemo = (key) => {
    const item = chatDemos[key];
    if (!item) return;
    setMessages((items) => [...items, { role: 'user', text: item.question }, { role: 'bot', text: item.answer }]);
  };

  async function send(event) {
    event.preventDefault();
    const message = input.trim();
    if (!message || busy) return;
    setInput('');
    setMessages((items) => [...items, { role: 'user', text: message }]);
    if (!localHost()) {
      setMessages((items) => [...items, { role: 'bot', text: 'The live assistant runs through the local portfolio backend. On this static GitHub Pages site, please choose one of the sample questions above or view the chatbot demo.' }]);
      return;
    }
    setBusy(true);
    try {
      const response = await fetch('http://localhost:3000/api/chat', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message }),
      });
      if (!response.ok) throw new Error('Backend is offline.');
      const data = await response.json();
      setMessages((items) => [...items, { role: 'bot', text: data.reply }]);
    } catch {
      setMessages((items) => [...items, { role: 'bot', text: 'Live backend is currently offline. Try one of the preset prompts or check out the Chatbot Demo in the Projects section.' }]);
    } finally { setBusy(false); }
  }

  return (
    <div className="assistant-shade" ref={overlayRef} onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="assistant-window" role="dialog" aria-modal="true" aria-label="Matias AI assistant">
        <header><span className="assistant-orbit">✳</span><div><strong>Matias AI Assistant</strong><small>Portfolio field assistant</small></div><button type="button" onClick={onClose} aria-label="Close assistant">×</button></header>
        <div className="assistant-messages" ref={messagesRef} aria-live="polite">{messages.map((message, index) => <p className={`assistant-message ${message.role}`} key={`${message.role}-${index}`}>{message.text}</p>)}</div>
        <div className="assistant-prompts">{prompts.map(([key, label, shortLabel]) => <button type="button" key={key} aria-label={label} onClick={() => replyWithDemo(key)}><span className="assistant-prompt-full">{label}</span><span className="assistant-prompt-short" aria-hidden="true">{shortLabel}</span></button>)}</div>
        <button className="assistant-demo-link" type="button" onClick={() => { onClose(); onOpenDemo('chatbot'); }}>View chatbot demo ↗</button>
        <form className="assistant-input" onSubmit={send}><input aria-label="Ask about Matias" value={input} onChange={(event) => setInput(event.target.value)} placeholder="Ask about Matias…" /><button disabled={busy} type="submit" aria-label="Send message">➤</button></form>
      </section>
    </div>
  );
}

function CodeViewer({ onClose }) {
  const [code, setCode] = useState('Loading PowerShell script…');
  const [copied, setCopied] = useState(false);
  React.useEffect(() => {
    fetch(portfolioAssets.powershellCode).then((response) => {
      if (!response.ok) throw new Error('Could not load script.');
      return response.text();
    }).then(setCode).catch(() => setCode('The PowerShell script could not be loaded.'));
  }, []);
  async function copy() {
    try { await navigator.clipboard.writeText(code); setCopied(true); window.setTimeout(() => setCopied(false), 1800); }
    catch { setCopied(false); }
  }
  return <Modal title="IT-diagnostiikka.ps1" onClose={onClose} className="code-modal"><p className="modal-intro">Windows automation for technical support usage.</p><pre><code>{code}</code></pre><button type="button" className="paper-action" onClick={copy}>{copied ? 'Copied ✓' : 'Copy code'}</button></Modal>;
}

function DemoViewer({ demo, onClose }) {
  const demoAssets = {
    powershell: ['PowerShell Automation Demo', portfolioAssets.powershellDemo],
    'modbus-data': ['Modbus Data Demo', portfolioAssets.modbusDemo],
    chatbot: ['Chatbot Demo', portfolioAssets.chatbotDemo],
  };
  const [title, image] = demoAssets[demo] || demoAssets.powershell;
  return <Modal title={title} onClose={onClose} className="demo-modal"><img className="demo-image" src={image} alt={`${title} animated demonstration`} /><p className="modal-intro">A recorded demonstration from the original portfolio project.</p></Modal>;
}

function LiveMonitor({ onClose, kind }) {
  const [status, setStatus] = useState('loading');
  const [rows, setRows] = useState([]);
  const [diagnostics, setDiagnostics] = useState(null);
  React.useEffect(() => {
    if (!localHost()) { setStatus('remote'); return; }
    fetch(kind === 'status' ? 'http://localhost:3000/api/status' : 'http://localhost:3000/api/modbus')
      .then((response) => { if (!response.ok) throw new Error('Live endpoint unavailable.'); return response.json(); })
      .then((data) => {
        if (kind === 'status') { setDiagnostics(data); setStatus('ready'); }
        else { setRows(data); setStatus(data.length ? 'ready' : 'empty'); }
      })
      .catch(() => setStatus('offline'));
  }, [kind]);
  const values = rows.map((row) => Number(row.Lampotila) || 0);
  const points = values.map((value, index) => `${values.length <= 1 ? 50 : 8 + (index / (values.length - 1)) * 84},${92 - Math.min(1, Math.max(0, value / 100)) * 78}`).join(' ');
  const isStatus = kind === 'status';
  return <Modal title={isStatus ? 'Device Live Mode' : 'Modbus Live Data'} onClose={onClose} className="live-modal">
    {status === 'ready' && isStatus && <><p className="modal-intro">Latest system diagnostics returned by the local SQL-backed service.</p><div className="diagnostics-grid">{[['Updated', diagnostics?.ScanDate], ['Host', diagnostics?.ComputerName], ['Free disk', diagnostics?.Levytila ? `${diagnostics.Levytila} GB` : '—'], ['Disk trend', diagnostics?.Trendi], ['Windows updates', diagnostics?.Paivitykset]].map(([label, value]) => <div key={label}><span>{label}</span><strong>{value || '—'}</strong></div>)}</div></>}
    {status === 'ready' && !isStatus && <><p className="modal-intro">Temperature samples returned by the local SQL-backed service.</p><svg className="live-chart" viewBox="0 0 100 100" role="img" aria-label="Temperature readings chart"><path d="M8 10v82h86M8 72h86M8 51h86M8 31h86" /><polyline points={points} /></svg><p className="modal-intro">{rows.length} readings · latest temperature {values.at(-1)} °C</p></>}
    {status === 'loading' && <p className="modal-intro">Connecting to the local portfolio service…</p>}
    {status === 'remote' && <p className="modal-intro">Live SQL data is available only through the local Node.js backend. View the recorded Modbus demonstration on this static GitHub Pages site.</p>}
    {status === 'offline' && <p className="modal-intro">The local backend is offline. Start it on port 3000 to load live Modbus data, or view the recorded demonstration.</p>}
    {status === 'empty' && <p className="modal-intro">The local backend is online, but it returned no Modbus readings.</p>}
  </Modal>;
}

function ThesisDialog({ onClose }) {
  return <Modal title="Cybersecurity in Embedded Systems" onClose={onClose} className="thesis-modal"><p className="modal-intro">Case study of industrial protocols: Modbus and CAN-bus.</p><ul className="thesis-list"><li><strong>Level 1 · Basic control</strong><span>CAN-bus and Modbus RTU at the physical level.</span></li><li><strong>Level 2 · Supervisory control</strong><span>Modbus TCP traffic between SCADA workstations and HMI devices.</span></li><li><strong>Level 3.5 · Industrial DMZ</strong><span>Segmentation, jump servers, and secure remote management.</span></li></ul><a className="paper-action" href="https://www.theseus.fi/handle/10024/918295" target="_blank" rel="noreferrer">Open thesis in Theseus ↗</a></Modal>;
}

export default function PortfolioBook() {
  const bookRef = useRef(null);
  const previousPageRef = useRef(0);
  const [layout, setLayout] = useState(readBookLayout);
  const [currentPage, setCurrentPage] = useState(0);
  const [flipState, setFlipState] = useState('read');
  const [spineContainer, setSpineContainer] = useState(null);
  const [orientation, setOrientation] = useState(() => layout.mobile ? 'portrait' : 'landscape');
  const [contentsOpen, setContentsOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [modal, setModal] = useState(null);

  const turnTo = useCallback((index) => {
    const physicalIndex = bookPages.indexOf(portfolioPages[index]);
    if (physicalIndex !== -1) bookRef.current?.pageFlip()?.turnToPage(physicalIndex);
    setContentsOpen(false);
  }, []);
  const previous = useCallback(() => turnBookPage(bookRef.current?.pageFlip(), 'previous'), []);
  const next = useCallback(() => turnBookPage(bookRef.current?.pageFlip(), 'next'), []);
  const onFlip = useCallback((event) => {
    const index = event.data;
    // Inside covers belong to desktop spreads; phone readers go straight to the content.
    if (event.object.getOrientation() === 'portrait' && bookPages[index]?.type === 'endpaper') {
      const direction = index < previousPageRef.current ? -1 : 1;
      event.object.turnToPage(index + direction);
      return;
    }
    previousPageRef.current = index;
    setCurrentPage(index);
  }, []);
  const onOrientation = useCallback((event) => setOrientation(event.data), []);
  const onState = useCallback((event) => setFlipState(event.data), []);
  const onInit = useCallback((event) => {
    // Anchor the seam to PageFlip's actual page area, which can be narrower than its outer layout.
    setSpineContainer(event.object.getUI().getDistElement());
    setOrientation(event.object.getOrientation());
    let index = event.object.getCurrentPageIndex();
    if (event.object.getOrientation() === 'portrait' && bookPages[index]?.type === 'endpaper') {
      index += bookPages[index].side === 'front' ? 1 : -1;
      event.object.turnToPage(index);
    }
    previousPageRef.current = index;
    setCurrentPage(index);
  }, []);

  React.useEffect(() => {
    const onResize = () => {
      const nextLayout = readBookLayout();
      // Height-only changes include the phone keyboard and browser bars: keep forms and page state mounted.
      if (nextLayout.mobile === layout.mobile && (!layout.mobile || nextLayout.width === layout.width)) return;
      setLayout(nextLayout);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [layout]);

  React.useLayoutEffect(() => {
    if (!spineContainer) return;
    const book = bookRef.current?.pageFlip();
    if (!book) return;
    // The React wrapper reads dimensions only at creation. Resize the existing engine to preserve inputs and listeners.
    const settings = book.getSettings();
    Object.assign(settings, {
      width: layout.width,
      height: layout.height,
      minWidth: layout.mobile ? layout.width : 310,
      maxWidth: layout.mobile ? layout.width : 520,
      minHeight: layout.mobile ? layout.height : 440,
      maxHeight: layout.mobile ? layout.height : 704,
      disableFlipByClick: layout.mobile,
    });
    const root = spineContainer.closest('.portfolio-flipbook');
    root.style.minWidth = `${settings.minWidth}px`;
    root.style.minHeight = `${settings.minHeight}px`;
    root.style.maxWidth = `${settings.maxWidth * 2}px`;
    book.getUI().setOrientationStyle(layout.mobile ? 'portrait' : 'landscape');
    book.update();
  }, [layout, spineContainer]);

  React.useEffect(() => {
    if (!spineContainer) return;
    const book = bookRef.current?.pageFlip();
    if (!book) return;

    const clearCornerPreview = () => {
      if (book.getState() === 'fold_corner') {
        book.getFlipController().showCorner({ x: -1, y: -1 });
      }
    };

    // Restrict only hover previews. PageFlip still handles dragging from the whole page.
    const onMouseMove = (event) => {
      if (layout.mobile) return;
      if (event.buttons !== 0 || !['read', 'fold_corner'].includes(book.getState())) return;
      if (!spineContainer.contains(event.target) || event.target.closest?.(BOOK_CONTROL_SELECTOR)) {
        clearCornerPreview();
        return;
      }

      const container = spineContainer.getBoundingClientRect();
      const bounds = book.getBoundsRect();
      const point = { x: event.clientX - container.left, y: event.clientY - container.top };
      const x = point.x - bounds.left;
      const y = point.y - bounds.top;
      const insideBook = x >= 0 && x <= bounds.width && y >= 0 && y <= bounds.height;
      const nearOuterEdge = x <= CORNER_PREVIEW_SIZE || bounds.width - x <= CORNER_PREVIEW_SIZE;
      const nearTopOrBottom = y <= CORNER_PREVIEW_SIZE || bounds.height - y <= CORNER_PREVIEW_SIZE;

      if (insideBook && nearOuterEdge && nearTopOrBottom) {
        book.getFlipController().showCorner(point);
      } else {
        clearCornerPreview();
      }
    };

    // Match nested icons and labels too; the library checks only the direct event target.
    const protectControl = (event) => {
      if (event.target.closest?.(BOOK_CONTROL_SELECTOR)) {
        clearCornerPreview();
        event.stopPropagation();
      }
    };

    let touchGesture = null;
    const onTouchStart = (event) => {
      if (!layout.mobile) return;
      event.stopPropagation();
      touchGesture = null;
      if (event.touches.length !== 1 || event.target.closest?.(BOOK_CONTROL_SELECTOR)) return;
      const touch = event.touches[0];
      touchGesture = { x: touch.clientX, y: touch.clientY, direction: null };
    };
    const onTouchMove = (event) => {
      if (!layout.mobile) return;
      event.stopPropagation();
      if (!touchGesture || event.touches.length !== 1) { touchGesture = null; return; }
      const touch = event.touches[0];
      const dx = Math.abs(touch.clientX - touchGesture.x);
      const dy = Math.abs(touch.clientY - touchGesture.y);
      if (!touchGesture.direction && Math.max(dx, dy) > 12) {
        touchGesture.direction = dx > dy * 1.3 ? 'horizontal' : 'vertical';
      }
      // Vertical gestures retain native scrolling inside the paper; horizontal gestures turn pages on release.
      if (touchGesture.direction === 'horizontal' && event.cancelable) event.preventDefault();
    };
    const onTouchEnd = (event) => {
      if (!layout.mobile) return;
      event.stopPropagation();
      const gesture = touchGesture;
      touchGesture = null;
      const touch = event.changedTouches[0];
      if (!gesture || !touch || gesture.direction !== 'horizontal' || book.getState() !== 'read') return;
      const dx = touch.clientX - gesture.x;
      const dy = Math.abs(touch.clientY - gesture.y);
      if (Math.abs(dx) < 48 || Math.abs(dx) < dy * 1.3) return;
      if (event.cancelable) event.preventDefault();
      turnBookPage(book, dx < 0 ? 'next' : 'previous');
    };
    const onTouchCancel = () => { touchGesture = null; };

    spineContainer.addEventListener('mousedown', protectControl, true);
    spineContainer.addEventListener('touchstart', layout.mobile ? onTouchStart : protectControl, { capture: true, passive: true });
    spineContainer.addEventListener('touchmove', onTouchMove, { capture: true, passive: false });
    spineContainer.addEventListener('touchend', onTouchEnd, { capture: true, passive: false });
    spineContainer.addEventListener('touchcancel', onTouchCancel, true);
    spineContainer.addEventListener('mouseleave', clearCornerPreview);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('blur', clearCornerPreview);
    return () => {
      clearCornerPreview();
      spineContainer.removeEventListener('mousedown', protectControl, true);
      spineContainer.removeEventListener('touchstart', layout.mobile ? onTouchStart : protectControl, true);
      spineContainer.removeEventListener('touchmove', onTouchMove, true);
      spineContainer.removeEventListener('touchend', onTouchEnd, true);
      spineContainer.removeEventListener('touchcancel', onTouchCancel, true);
      spineContainer.removeEventListener('mouseleave', clearCornerPreview);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('blur', clearCornerPreview);
    };
  }, [spineContainer, layout.mobile, layout.width]);

  React.useEffect(() => {
    const onKeyDown = (event) => {
      if (modal?.type === 'archive') return;
      const target = event.target;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(target?.tagName) || target?.isContentEditable) return;
      if (event.key === 'ArrowLeft') previous();
      if (event.key === 'ArrowRight') next();
      if (event.key.toLowerCase() === 'c') setContentsOpen((open) => !open);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [next, previous, modal]);

  const isFrontCover = currentPage === 0;
  const isBackCover = currentPage === bookPages.length - 1;
  const isClosed = isFrontCover || isBackCover;
  const rightPage = orientation === 'landscape' && !isClosed ? bookPages[currentPage + 1] : null;
  const visiblePage = rightPage && rightPage.type !== 'endpaper' ? rightPage : bookPages[currentPage];
  const activePageIndex = Math.max(0, portfolioPages.indexOf(visiblePage));
  const currentLabel = isFrontCover ? 'Front cover' : portfolioPages[activePageIndex]?.title || 'Portfolio';
  const coverPosition = orientation === 'landscape' && isClosed && flipState !== 'flipping'
    ? (isFrontCover ? 'is-front-cover' : 'is-back-cover')
    : '';

  return (
    <main className="portfolio-shell">
      <Header onHome={() => turnTo(0)} onContents={() => setContentsOpen((open) => !open)} contentsOpen={contentsOpen} />
      <section className="book-stage" aria-label="Interactive portfolio book">
        <div className="stage-blueprint" aria-hidden="true" />
        <div className="stage-caption"><span>FIELD JOURNAL / MG-2026</span><span>SECURE SYSTEMS · INDUSTRIAL IT</span></div>
        <p className="mobile-reading-hint">Swipe to turn · Scroll to read</p>
        <div className={`book-surround ${isClosed ? 'is-closed' : ''} ${coverPosition}`} style={layout.mobile ? { '--mobile-page-height': `${layout.height}px` } : undefined}>
          <div className="book-object-shadow" aria-hidden="true" />
          <div className="book-spread" aria-label={isFrontCover ? 'Portfolio book, front cover' : `Portfolio book, current page ${activePageIndex} of ${pageCount}`}>
            <HTMLFlipBook
              ref={bookRef}
              width={layout.width}
              height={layout.height}
              size="stretch"
              minWidth={layout.mobile ? layout.width : 310}
              maxWidth={layout.mobile ? layout.width : 520}
              minHeight={layout.mobile ? layout.height : 440}
              maxHeight={layout.mobile ? layout.height : 704}
              drawShadow
              maxShadowOpacity={0.48}
              flippingTime={880}
              usePortrait
              startPage={previousPageRef.current}
              autoSize
              showCover
              renderOnlyPageLengthChange
              mobileScrollSupport
              clickEventForward
              disableFlipByClick={layout.mobile}
              useMouseEvents
              swipeDistance={28}
              showPageCorners={false}
              onFlip={onFlip}
              onChangeOrientation={onOrientation}
              onChangeState={onState}
              onInit={onInit}
              className="portfolio-flipbook"
            >
              {bookPages.map((page) => (
                <ForwardBookPage
                  key={page.title}
                  page={page}
                  onOpenArchive={(event) => setModal({ type: 'archive', trigger: event.currentTarget })}
                  onDemo={(demo) => setModal({ type: 'demo', demo })}
                  onCode={() => setModal({ type: 'code' })}
                  onLive={(kind) => setModal({ type: 'live', kind })}
                  onOpenThesis={() => setModal({ type: 'thesis' })}
                />
              ))}
            </HTMLFlipBook>
            {spineContainer && createPortal(<span className="spine-highlight" aria-hidden="true" />, spineContainer)}
          </div>
          <div className="current-note"><span className="current-note-pin" />NOW OPEN <strong>{currentLabel}</strong></div>
        </div>
        <ThumbnailRail currentPage={activePageIndex} onSelect={turnTo} />
        <PageControls currentPage={activePageIndex} onPrevious={previous} onNext={next} onAssistant={() => setAssistantOpen(true)} />
      </section>
      <div className="status-line"><span className="status-led" /> PORTFOLIO FIELD NOTES <i /> STATIC EDITION · 2026</div>
      {contentsOpen && <ContentsDrawer currentPage={activePageIndex} onSelect={turnTo} onClose={() => setContentsOpen(false)} />}
      {assistantOpen && <Assistant onClose={() => setAssistantOpen(false)} onOpenDemo={(demo) => setModal({ type: 'demo', demo })} />}
      {modal?.type === 'archive' && <ProjectArchive trigger={modal.trigger} onClose={() => setModal(null)} />}
      {modal?.type === 'demo' && <DemoViewer demo={modal.demo} onClose={() => setModal(null)} />}
      {modal?.type === 'code' && <CodeViewer onClose={() => setModal(null)} />}
      {modal?.type === 'live' && <LiveMonitor kind={modal.kind} onClose={() => setModal(null)} />}
      {modal?.type === 'thesis' && <ThesisDialog onClose={() => setModal(null)} />}
    </main>
  );
}
