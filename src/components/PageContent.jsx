import React from 'react';
import { archivedProjects, pageCount, portfolioAssets } from '../data/portfolio.js';

function PaperHeading({ children, eyebrow }) {
  return (
    <header className="paper-heading">
      {eyebrow && <span className="paper-eyebrow">{eyebrow}</span>}
      <h2>{children}</h2>
      <span className="heading-rule" aria-hidden="true" />
    </header>
  );
}

function CoverPage({ page }) {
  return (
    <div className="cover-art">
      <div className="cover-border" />
      <div className="cover-topline"><span className="gear-mark">⚙</span>{page.kicker}</div>
      <div className="cover-copy">
        <h1>{page.title}</h1>
        <p className="cover-role">{page.role}</p>
        <p className="cover-subtitle">{page.subtitle}</p>
        <div className="circuit-emblem" aria-hidden="true">
          <svg viewBox="0 0 260 155" role="presentation">
            <path d="M0 25h64l18 18h25M0 76h48m164 0h48M0 128h64l18-18h25M260 25h-64l-18 18h-25M260 128h-64l-18-18h-25" />
            <circle cx="130" cy="77" r="51" /><circle cx="130" cy="77" r="34" />
            <path d="M130 42v70M95 77h70M106 53l48 48m0-48-48 48" />
            <circle cx="130" cy="77" r="8" />
            <circle cx="23" cy="25" r="3" /><circle cx="237" cy="76" r="3" />
            <circle cx="23" cy="128" r="3" />
          </svg>
        </div>
        <p className="cover-tagline">{page.tagline}</p>
      </div>
      <div className="cover-footer"><span />PORTFOLIO<span /></div>
      <span className="cover-stamp">MG<br />2026</span>
    </div>
  );
}

function InsideCoverPage() {
  return (
    <div className="inside-cover-art" aria-hidden="true">
      <svg className="endpaper-circuits" viewBox="0 0 240 110" focusable="false">
        <path d="M0 12h100l40 40h70M0 28h77l40 40h63M0 44h53l40 40h57" />
        <circle cx="210" cy="52" r="4" /><circle cx="180" cy="68" r="4" /><circle cx="150" cy="84" r="4" />
      </svg>
      <svg className="endpaper-compass" viewBox="0 0 360 360" focusable="false">
        <circle cx="180" cy="180" r="132" /><circle cx="180" cy="180" r="118" />
        {Array.from({ length: 48 }, (_, index) => (
          <line key={`tick-${index}`} x1="180" y1="48" x2="180" y2={index % 6 === 0 ? 63 : 55} transform={`rotate(${index * 7.5} 180 180)`} />
        ))}
        {Array.from({ length: 8 }, (_, index) => (
          <g key={`point-${index}`} transform={`rotate(${index * 45} 180 180)`}>
            <path d={`M180 ${index % 2 === 0 ? 28 : 57}L164 164L180 154L196 164Z`} />
            <path d={`M180 ${index % 2 === 0 ? 28 : 57}V154`} />
          </g>
        ))}
        <circle cx="180" cy="180" r="19" />
        <text x="180" y="17">N</text><text x="180" y="355">S</text>
      </svg>
      <p className="endpaper-motto">Exploring technology.</p>
    </div>
  );
}

function MountainEtching() {
  const trees = [
    { x: 24, height: 39 }, { x: 49, height: 61 }, { x: 76, height: 47 },
    { x: 335, height: 74 }, { x: 359, height: 51 }, { x: 388, height: 62 },
  ];

  return (
    <div className="mountain-etching" aria-hidden="true">
      <svg viewBox="0 0 420 166" preserveAspectRatio="none" focusable="false">
        <path d="M35 139L91 100L111 112L150 68L182 25L220 73L260 48L302 92L324 82L381 140M70 115L91 100L108 120L123 108M150 68L171 82L185 68L206 86L182 25M220 73L240 63M260 48L282 92L260 77L292 116M302 92L324 82L342 117" />
        <path className="mountain-hatching" d="M177 42L191 76M175 49L185 72M262 59L278 94M266 71L284 103M144 82L159 101M149 88L162 107M308 104L326 128M315 108L331 132" />
        {trees.map(({ x, height }) => (
          <g key={x} transform={`translate(${x} 143) scale(${height / 64})`}>
            <path d="M0-64L-10-44H-5L-19-23H-9L-25 0H25L9-23H19L5-44H10ZM0-61V8" />
          </g>
        ))}
        <path d="M3 145H415M16 148L405 148" />
        <g className="ground-hatching">
          {Array.from({ length: 24 }, (_, index) => (
            <path key={index} d={`M${10 + index * 17} 157l21-12m-12 5l8-5`} />
          ))}
        </g>
      </svg>
    </div>
  );
}

function AboutPage({ page }) {
  return (
    <>
      <PaperHeading eyebrow={page.section}>{page.title}</PaperHeading>
      <div className="about-layout">
        <figure className="portrait-photo photo-tape">
          <img src={page.image} alt="Matias Grahn" />
          <figcaption>MATIAS GRAHN · HELSINKI</figcaption>
        </figure>
        <div className="about-copy">
          {page.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </div>
      </div>
      <section className="journal-section education-section">
        <h3><span className="section-icon">✦</span> Education</h3>
        {page.education.map((item) => (
          <div className="education-row" key={item.title}>
            <div><strong>{item.title}</strong><span>{item.school}</span></div>
            <span className="date-note">{item.date}</span>
          </div>
        ))}
      </section>
      <section className="journal-section interest-section">
        <h3><span className="section-icon">⌘</span> Interests</h3>
        <ul className="interest-list">{page.interests.map((item) => <li key={item}>{item}</li>)}</ul>
      </section>
      <MountainEtching />
    </>
  );
}

function ProfilePage({ page }) {
  return (
    <>
      <PaperHeading eyebrow={page.section}>{page.title}</PaperHeading>
      <p className="page-lead">{page.lead}</p>
      {page.paragraphs.map((paragraph) => <p className="page-paragraph" key={paragraph}>{paragraph}</p>)}
      <figure className="map-figure">
        <img src={page.image} alt="Map highlighting the Helsinki region" />
        <figcaption>FIELD LOCATION  ·  60°10′N 24°56′E</figcaption>
      </figure>
      <div className="ink-note"><span className="stamp-dot" />{page.note}</div>
    </>
  );
}

function SkillsPage({ page }) {
  return (
    <>
      <PaperHeading eyebrow={page.section}>{page.title}</PaperHeading>
      <p className="page-lead">A practical mix of infrastructure, software, and systems thinking.</p>
      <div className="skills-paper-grid">
        {page.skills.map((skill, index) => (
          <article className="skill-paper-card" key={skill.title}>
            <span className="skill-index">0{index + 1}</span>
            <span className="skill-symbol">{skill.icon}</span>
            <h3>{skill.title}</h3>
            <p>{skill.text}</p>
          </article>
        ))}
      </div>
      <p className="margin-note">FIELD NOTE · Always curious, always learning.</p>
    </>
  );
}

function ThesisPage({ page, onOpenThesis }) {
  return (
    <>
      <PaperHeading eyebrow={page.section}>{page.title}</PaperHeading>
      <p className="paper-subtitle">{page.subtitle}</p>
      <figure className="thesis-figure">
        <img src={page.image} alt="Purdue model illustration from the thesis" />
        <figcaption>Industrial network layers and protocol-specific interfaces.</figcaption>
      </figure>
      {page.paragraphs.map((paragraph) => <p className="page-paragraph thesis-copy" key={paragraph}>{paragraph}</p>)}
      <button className="paper-action" onClick={onOpenThesis} type="button">Open thesis reference <span>↗</span></button>
    </>
  );
}

function ProjectPage({ page, onDemo, onCode, onLive }) {
  return (
    <>
      <PaperHeading eyebrow={page.section}>{page.title}</PaperHeading>
      {page.projectTitle && <h3 className="featured-title">{page.projectTitle}</h3>}
      <div className="project-plate" aria-hidden="true">
        <span className={`project-sketch sketch-${page.demo}`} />
      </div>
      <p className="project-description">{page.description}</p>
      <div className="project-tags">{page.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
      <div className="project-actions">
        {page.link && <a className="paper-action" href={page.link} target="_blank" rel="noreferrer">View project <span>↗</span></a>}
        {page.code && <button className="paper-action" onClick={onCode} type="button">Read PowerShell script <span>⌘</span></button>}
        {page.demo && <button className="paper-action" onClick={() => onDemo(page.demo)} type="button">View demo <span>▷</span></button>}
        {page.live && <button className="paper-action paper-action-muted" onClick={() => onLive(page.live)} type="button">{page.live === 'status' ? 'Device live mode' : 'Live monitoring'} <span>↗</span></button>}
      </div>
    </>
  );
}

function ArchivePage({ onOpenArchive }) {
  return (
    <>
      <svg className="archive-traces" viewBox="0 0 174 104" aria-hidden="true">
        <path d="M170 5l-33 33h-30M170 21l-33 33H83L53 84H13M170 38l-33 33H94L70 95" />
        <circle cx="107" cy="38" r="3" /><circle cx="13" cy="84" r="3" /><circle cx="70" cy="95" r="3" />
      </svg>
      <button type="button" className="archive-folder" aria-haspopup="dialog" onClick={onOpenArchive}>
        <span className="folder-label">
          <strong>Project Archive</strong>
          <span>{archivedProjects.length} additional projects</span>
          <span className="folder-action">Open archive ↗</span>
        </span>
      </button>
    </>
  );
}

function ContactPage({ page }) {
  return (
    <>
      <PaperHeading eyebrow={page.section}>{page.title}</PaperHeading>
      <p className="page-lead">{page.description}</p>
      <div className="contact-details">
        <a href={`mailto:${page.email}`}><span>EMAIL</span>{page.email}</a>
        <a href={`tel:${page.phone.replaceAll(' ', '')}`}><span>PHONE</span>{page.phone}</a>
      </div>
      <ContactForm />
    </>
  );
}

function ContactForm() {
  const [state, setState] = React.useState('idle');

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setState('sending');
    const formData = new FormData(form);
    try {
      const response = await fetch('https://formspree.io/f/xwvaepje', {
        method: 'POST',
        body: formData,
        headers: { Accept: 'application/json' },
      });
      if (!response.ok) throw new Error('Message could not be sent.');
      setState('sent');
      form.reset();
    } catch {
      setState('error');
    }
  }

  return (
    <form className="paper-contact-form" onSubmit={submit}>
      <h3>Or drop a message here</h3>
      <label>Email address<input name="email" type="email" autoComplete="email" required placeholder="you@example.com" /></label>
      <label>Message<textarea name="message" required rows="3" placeholder="Type your message here…" /></label>
      <button className="paper-action paper-action-submit" disabled={state === 'sending'} type="submit">
        {state === 'sending' ? 'Sending…' : state === 'sent' ? 'Message sent ✓' : 'Send message ↗'}
      </button>
      {state === 'error' && <p className="form-status" role="alert">Message could not be sent. Please email Matias directly.</p>}
    </form>
  );
}

function DocumentsPage({ page }) {
  return (
    <>
      <PaperHeading eyebrow={page.section}>{page.title}</PaperHeading>
      <InsideCoverPage />
      <div className="document-stack">
        {page.links.map((item, index) => (
          <a className="document-card" href={item.file} target="_blank" rel="noreferrer" key={item.label}>
            <span className="document-seal">PDF</span>
            <span><small>MATIAS GRAHN</small><strong>{item.label}</strong></span>
            <span className="document-download">↓</span>
            <span className="document-number">0{index + 1}</span>
          </a>
        ))}
      </div>
      <div className="location-card">
        <img src={portfolioAssets.locationMap} alt="Helsinki region" />
        <div><span>FIELD LOCATION</span><strong>{page.location}</strong></div>
      </div>
      <h3 className="connect-heading">Connect</h3>
      <div className="social-links">{page.socials.map((item) => <a href={item.href} target="_blank" rel="noreferrer" key={item.label}>{item.label} ↗</a>)}</div>
    </>
  );
}

function ClosingPage({ page }) {
  return (
    <div className="closing-art">
      <span className="closing-mark">⚙</span>
      <p className="closing-kicker">FIELD NOTES · 2026</p>
      <h2>{page.title}</h2>
      <div className="closing-rule"><span /></div>
      <p className="closing-subtitle">{page.subtitle}</p>
      <a href="mailto:matiasgrahn@hotmail.com">LET’S CONNECT ↗</a>
    </div>
  );
}

export default function PageContent({ page, onDemo, onCode, onLive, onOpenThesis, onOpenArchive }) {
  switch (page.type) {
    case 'cover': return <CoverPage page={page} />;
    case 'endpaper': return <InsideCoverPage />;
    case 'about': return <AboutPage page={page} />;
    case 'profile': return <ProfilePage page={page} />;
    case 'skills': return <SkillsPage page={page} />;
    case 'thesis': return <ThesisPage page={page} onOpenThesis={onOpenThesis} />;
    case 'project': return <ProjectPage page={page} onDemo={onDemo} onCode={onCode} onLive={onLive} />;
    case 'archive': return <ArchivePage onOpenArchive={onOpenArchive} />;
    case 'contact': return <ContactPage page={page} />;
    case 'documents': return <DocumentsPage page={page} />;
    case 'closing': return <ClosingPage page={page} />;
    default: return null;
  }
}

export function BookPage({ page, ...handlers }, ref) {
  const isCover = page.type === 'cover' || page.type === 'closing';
  const isEndpaper = page.type === 'endpaper';
  return (
    <div className={`book-page ${isCover ? 'book-page-cover' : ''} page-${page.type}`} ref={ref} data-density={isCover || isEndpaper ? 'hard' : 'soft'}>
      <div className="page-paper">
        <PageContent page={page} {...handlers} />
        {!isCover && !isEndpaper && <span className="page-index">{page.folio}<i>/</i>{pageCount}</span>}
      </div>
    </div>
  );
}

export const ForwardBookPage = React.forwardRef(BookPage);

