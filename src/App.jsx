import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, FileText, Menu, RotateCcw, Volume2, VolumeX, X } from 'lucide-react';
import { CHAPTERS, PORTFOLIO_DATA } from './data/portfolioData';
import { InkFilters } from './components/InkFilters';
import { InkAtmosphere } from './components/InkAtmosphere';
import { BrushPenAndSpine } from './components/BrushPenAndSpine';
import { HeroIntro } from './components/HeroIntro';
import { ChapterHeader } from './components/ChapterHeader';
import { ArmorySection } from './components/ArmorySection';
import { ProjectModal } from './components/ProjectModal';
import { ResumeView } from './components/ResumeView';
import { ContactDispatch } from './components/ContactDispatch';
import { playBrushWhisper } from './utils/brushAudio';

const INK_REVEAL = {
  hidden: { opacity: 0, y: 18, clipPath: 'inset(0 100% 0 0)' },
  show: {
    opacity: 1,
    y: 0,
    clipPath: 'inset(0 -4% 0 0)',
    transition: { duration: 0.72, ease: [0.22, 1, 0.36, 1] },
  },
};

export default function App() {
  const { profile, experience, education, skills, achievements, certifications } = PORTFOLIO_DATA;

  const [view, setView] = useState(() =>
    window.location.hash === '#resume' ? 'resume' : 'portfolio'
  );
  const [autoPrintResume, setAutoPrintResume] = useState(false);
  const [replayToken, setReplayToken] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [activeChapterId, setActiveChapterId] = useState('prologue');
  const [scrollPct, setScrollPct] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const scrollProgressRef = useRef(0);
  const scrollVelocityRef = useRef(0);
  const lastScrollYRef = useRef(0);
  const heroTipRef = useRef(null);
  const chapterTipsRef = useRef({});
  const activeBrushTipRef = useRef(null);
  const introActiveRef = useRef(true);
  const toastTimerRef = useRef(null);

  const showToast = useCallback((msg) => {
    setToast(msg);
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 2200);
  }, []);

  const syncBrushTip = useCallback(() => {
    if (introActiveRef.current && heroTipRef.current) {
      activeBrushTipRef.current = heroTipRef.current;
      return;
    }
    const tips = Object.values(chapterTipsRef.current).filter(Boolean);
    activeBrushTipRef.current = tips.length > 0 ? tips[tips.length - 1] : null;
  }, []);

  const handleHeroTip = useCallback(
    (tip) => {
      heroTipRef.current = tip;
      syncBrushTip();
    },
    [syncBrushTip]
  );

  const handleChapterTip = useCallback(
    (id, tip) => {
      if (tip) {
        chapterTipsRef.current[id] = tip;
      } else {
        delete chapterTipsRef.current[id];
      }
      syncBrushTip();
    },
    [syncBrushTip]
  );

  // Sync URL hash for Resume view
  useEffect(() => {
    function onHashChange() {
      if (window.location.hash === '#resume') {
        setView('resume');
      } else if (view === 'resume') {
        setView('portfolio');
      }
    }
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [view]);

  // Track global scroll progress, velocity, brush whisper sound, and active chapter
  useEffect(() => {
    if (view !== 'portfolio') return;

    let decayTimer = null;

    function update() {
      const sy = window.scrollY;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.max(0, Math.min(1, sy / maxScroll));
      const vel = sy - lastScrollYRef.current;
      lastScrollYRef.current = sy;

      scrollProgressRef.current = pct;
      scrollVelocityRef.current = vel;
      const roundedPct = Math.round(pct * 100);
      setScrollPct((prev) => (prev === roundedPct ? prev : roundedPct));

      // Gently return scroll velocity to zero when user pauses scrolling
      clearTimeout(decayTimer);
      decayTimer = setTimeout(() => {
        scrollVelocityRef.current = 0;
      }, 90);

      if (Math.abs(vel) > 3 && !introActiveRef.current) {
        playBrushWhisper(soundEnabled, Math.min(0.04, Math.abs(vel) * 0.00075));
      }

      const vh = window.innerHeight;
      let current = 'prologue';
      for (const ch of CHAPTERS) {
        const el = document.getElementById(ch.id);
        if (el) {
          const r = el.getBoundingClientRect();
          if (r.top <= vh * 0.42) current = ch.id;
        }
      }
      setActiveChapterId((prev) => (prev === current ? prev : current));
    }

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      clearTimeout(decayTimer);
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [view, soundEnabled]);

  const openResume = useCallback((shouldPrint = false) => {
    setMobileMenuOpen(false);
    setAutoPrintResume(shouldPrint === true);
    setView('resume');
    window.history.replaceState(null, '', '#resume');
  }, []);

  const backToPortfolio = useCallback(() => {
    setAutoPrintResume(false);
    setView('portfolio');
    window.history.replaceState(null, '', '#prologue');
    setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 60);
  }, []);

  const handleReplay = useCallback(() => {
    setMobileMenuOpen(false);
    if (view !== 'portfolio') {
      setView('portfolio');
      window.history.replaceState(null, '', '#prologue');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => setReplayToken((n) => n + 1), 220);
  }, [view]);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      if (next) {
        playBrushWhisper(true, 0.045);
        showToast('BRUSH INK SOUND ENABLED');
      } else {
        showToast('BRUSH INK SOUND MUTED');
      }
      return next;
    });
  }, [showToast]);

  return (
    <>
      <InkFilters />
      <div className="paper-grain" aria-hidden="true" />
      <InkAtmosphere />

      {/* Fixed Manuscript HUD Header */}
      <header className="hud-header">
        <a
          href="#prologue"
          className="hud-brand"
          onClick={(e) => {
            if (view === 'resume') {
              e.preventDefault();
              backToPortfolio();
            }
          }}
        >
          <span className="hanko-mini">印</span>
          <span>PRIYANSHU // NOIDA</span>
        </a>

        {view === 'portfolio' && (
          <nav className="hud-nav" aria-label="Primary chapters">
            {CHAPTERS.slice(1, 7).map((ch) => (
              <a
                key={ch.id}
                href={`#${ch.id}`}
                className={activeChapterId === ch.id ? 'is-active' : ''}
              >
                {ch.num} {ch.label}
              </a>
            ))}
          </nav>
        )}

        <div className="hud-actions">
          <button
            type="button"
            className={`hud-btn hud-btn--sound ${soundEnabled ? 'is-on' : ''}`}
            onClick={toggleSound}
            title="Toggle subtle dry-brush ink sound"
          >
            {soundEnabled ? <Volume2 size={13} /> : <VolumeX size={13} />}
            <span className="hud-btn-text">{soundEnabled ? 'INK: ON' : 'INK: OFF'}</span>
          </button>

          {view === 'portfolio' && (
            <button
              type="button"
              className="hud-btn hud-btn--hide-sm"
              onClick={handleReplay}
              title="Replay brush-ink intro"
            >
              <RotateCcw size={13} />
              <span>REPLAY</span>
            </button>
          )}

          {view === 'portfolio' ? (
            <button type="button" className="hud-btn hud-btn--primary" onClick={openResume}>
              <FileText size={13} />
              <span>RESUME / CV</span>
            </button>
          ) : (
            <button type="button" className="hud-btn hud-btn--primary" onClick={backToPortfolio}>
              PORTFOLIO
            </button>
          )}

          {view === 'portfolio' && (
            <button
              type="button"
              className="hud-btn hud-mobile-toggle"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle chapter menu"
            >
              {mobileMenuOpen ? <X size={15} /> : <Menu size={15} />}
            </button>
          )}
        </div>
      </header>

      {/* Mobile Drawer Menu */}
      <AnimatePresence>
        {mobileMenuOpen && view === 'portfolio' && (
          <motion.nav
            className="mobile-drawer"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22 }}
            aria-label="Mobile navigation"
          >
            {CHAPTERS.map((ch) => (
              <a
                key={ch.id}
                href={`#${ch.id}`}
                onClick={() => setMobileMenuOpen(false)}
                className={activeChapterId === ch.id ? 'is-active' : ''}
              >
                <span className="mobile-drawer-kanji">{ch.kanji}</span>
                <span>
                  {ch.num} · {ch.label}
                </span>
              </a>
            ))}
            <button type="button" className="btn btn--ink" onClick={handleReplay} style={{ marginTop: 8 }}>
              <RotateCcw size={13} />
              <span>Replay Intro</span>
            </button>
          </motion.nav>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {view === 'resume' ? (
          <ResumeView key="resume" onBack={backToPortfolio} autoPrint={autoPrintResume} />
        ) : (
          <motion.div
            key="portfolio"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <BrushPenAndSpine
              scrollProgress={scrollProgressRef}
              scrollVelocity={scrollVelocityRef}
              activeChapterId={activeChapterId}
              brushTipRef={activeBrushTipRef}
              introActiveRef={introActiveRef}
            />

            {/* Floating Scroll Percentage Readout */}
            <div className="scroll-pct" aria-hidden="true">
              <span className="scroll-pct-dot" />
              <span>INK</span>
              <span>{String(scrollPct).padStart(3, '0')}%</span>
            </div>

            <main className="scroll-main">
              {/* CH.00 — MAIN CHARACTER INTRO */}
              <HeroIntro
                replayToken={replayToken}
                soundEnabled={soundEnabled}
                onOpenResume={openResume}
                onHeroTip={handleHeroTip}
                introActiveRef={introActiveRef}
              />

              {/* CH.01 — DOSSIER */}
              <section id="dossier" className="chapter">
                <div className="container">
                  <ChapterHeader
                    kanji="壱"
                    index="CH.01"
                    kicker="PROLOGUE · ORIGIN & PHILOSOPHY"
                    title="DOSSIER"
                    meta="MANUSCRIPT // I"
                    onTipUpdate={handleChapterTip}
                  />

                  <div className="dossier-grid">
                    <motion.div
                      variants={INK_REVEAL}
                      initial="hidden"
                      whileInView="show"
                      viewport={{ once: true, amount: 0.25 }}
                    >
                      <p className="manifesto-quote">
                        Every dataset is an untold scroll. Every model is a{' '}
                        <span className="ink-underline">brushstroke of signal</span> carved out of
                        noise.
                      </p>
                      <p className="manifesto-sub">
                        I&rsquo;m <strong>{profile.name}</strong> — a B.Tech Computer Science
                        student at ABES Engineering College (2024–2028) focused on turning raw
                        telemetry, medical &amp; vision data, and multimodal streams into
                        production-ready intelligence. From interning in Data Science at{' '}
                        <strong>Thiranex</strong> and auditing RLHF ground truth at{' '}
                        <strong>CrowdGen (Appen)</strong>, to shipping{' '}
                        <strong>IndustrialSense</strong> as a Codesprint 2026 Hackathon Finalist and
                        ranking in the <strong>Top 5% at DTU&rsquo;s Deep Learning School</strong>,
                        I build systems that bridge rigorous analytics with real-world engineering.
                      </p>
                    </motion.div>

                    <div className="stat-plaques">
                      {profile.stats.map((s, idx) => (
                        <motion.div
                          className="stat-plaque"
                          key={s.label}
                          initial={{ opacity: 0, y: 18 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true, amount: 0.3 }}
                          transition={{ duration: 0.5, delay: idx * 0.08 }}
                          whileHover={{ y: -3, x: -2 }}
                        >
                          <div className="stat-plaque-value">{s.value}</div>
                          <div className="stat-plaque-label">{s.label}</div>
                          <div className="stat-plaque-note">{s.note}</div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </div>
              </section>

              {/* CH.02 — CHRONICLE / EXPERIENCE & EDUCATION */}
              <section id="experience" className="chapter chapter--linen-deep">
                <div className="container">
                  <ChapterHeader
                    kanji="弐"
                    index="CH.02"
                    kicker="CAREER LOG · EXPERIENCE & TRAINING"
                    title="CHRONICLE"
                    meta="MANUSCRIPT // II"
                    onTipUpdate={handleChapterTip}
                  />

                  <div className="chronicle-grid">
                    <div>
                      <div className="col-label">■ FIELD EXPERIENCE</div>
                      <div className="timeline">
                        {experience.map((item, idx) => (
                          <motion.article
                            key={item.org}
                            className="timeline-card"
                            variants={INK_REVEAL}
                            initial="hidden"
                            whileInView="show"
                            viewport={{ once: true, amount: 0.25 }}
                            transition={{ delay: idx * 0.1 }}
                          >
                            <div className="timeline-head">
                              <h3 className="timeline-role">{item.role}</h3>
                              <span className="timeline-period">{item.period}</span>
                            </div>
                            <div className="timeline-org">
                              {item.org} · {item.mode} · {item.type}
                            </div>
                            <ul className="timeline-list">
                              {item.bullets.map((b) => (
                                <li key={b}>{b}</li>
                              ))}
                            </ul>
                            <div className="tag-row">
                              {item.stack.map((t) => (
                                <span className="tag" key={t}>
                                  {t}
                                </span>
                              ))}
                            </div>
                          </motion.article>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="col-label">■ ACADEMIC SCROLL</div>
                      {education.map((e, idx) => (
                        <motion.article
                          key={e.institution}
                          className="edu-card"
                          initial={{ opacity: 0, x: 18 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          viewport={{ once: true, amount: 0.3 }}
                          transition={{ duration: 0.52, delay: idx * 0.1 }}
                        >
                          <div className="edu-period">{e.period}</div>
                          <h3 className="edu-degree">{e.degree}</h3>
                          <div className="edu-inst">
                            {e.institution} · {e.location}
                          </div>
                          <div className="edu-score">{e.score}</div>
                        </motion.article>
                      ))}
                    </div>
                  </div>
                </div>
              </section>

              {/* CH.03 — ARMORY / FILTERABLE + SEARCHABLE TECHNICAL PROJECTS */}
              <ArmorySection
                onSelectProject={setSelectedProject}
                onTipUpdate={handleChapterTip}
              />

              {/* CH.04 — ARSENAL / TECHNICAL SKILLS */}
              <section id="skills" className="chapter chapter--charcoal">
                <div className="container">
                  <ChapterHeader
                    kanji="肆"
                    index="CH.04"
                    kicker="MASTERED DISCIPLINES · TECHNICAL STACK"
                    title="ARSENAL"
                    meta="MANUSCRIPT // IV"
                    dark
                    onTipUpdate={handleChapterTip}
                  />

                  <div className="skills-grid">
                    {skills.map((g, idx) => (
                      <motion.div
                        key={g.group}
                        className="skill-scroll"
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: 0.5, delay: idx * 0.08 }}
                      >
                        <div className="skill-scroll-head">
                          <div>
                            <div className="skill-code">{g.code}</div>
                            <div className="skill-group-name">{g.group}</div>
                          </div>
                          <div className="skill-kanji">{g.kanji}</div>
                        </div>
                        <div className="skill-pills">
                          {g.items.map((item) => (
                            <motion.span
                              className="skill-pill"
                              key={item}
                              whileHover={{ y: -2, x: -1 }}
                            >
                              {item}
                            </motion.span>
                          ))}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </section>

              {/* CH.05 — HONORS & CERTIFICATIONS */}
              <section id="honors" className="chapter">
                <div className="container">
                  <ChapterHeader
                    kanji="伍"
                    index="CH.05"
                    kicker="COMMENDATIONS · ACHIEVEMENTS & CREDENTIALS"
                    title="HONORS"
                    meta="MANUSCRIPT // V"
                    onTipUpdate={handleChapterTip}
                  />

                  <div className="honors-grid">
                    {achievements.map((a, idx) => (
                      <motion.div
                        key={a.title}
                        className="honor-card"
                        initial={{ opacity: 0, y: 18 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.25 }}
                        transition={{ duration: 0.5, delay: idx * 0.08 }}
                        whileHover={{ y: -3, x: -2 }}
                      >
                        <div className="honor-top">
                          <span className="honor-rank">{a.rank}</span>
                          <span className="honor-seal">{a.seal}</span>
                        </div>
                        <h3 className="honor-title">{a.title}</h3>
                        <p className="honor-detail">{a.detail}</p>
                      </motion.div>
                    ))}
                  </div>

                  <div className="col-label">■ VERIFIED CERTIFICATIONS</div>
                  <div className="cert-list">
                    {certifications.map((c, idx) => (
                      <motion.div
                        key={c.title}
                        className="cert-row"
                        initial={{ opacity: 0, x: -14 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, amount: 0.4 }}
                        transition={{ duration: 0.42, delay: idx * 0.05 }}
                      >
                        <span className="cert-year">{c.year}</span>
                        <span className="cert-title">{c.title}</span>
                        <span className="cert-issuer">{c.issuer}</span>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </section>

              {/* CH.06 — RESUME / CV SNAPSHOT */}
              <section id="resume-preview" className="chapter chapter--linen-deep">
                <div className="container">
                  <ChapterHeader
                    kanji="陸"
                    index="CH.06"
                    kicker="OFFICIAL RECORD · PRINTABLE RESUME & CV"
                    title="RESUME"
                    meta="MANUSCRIPT // VI"
                    onTipUpdate={handleChapterTip}
                  />

                  <motion.div
                    className="resume-panel"
                    variants={INK_REVEAL}
                    initial="hidden"
                    whileInView="show"
                    viewport={{ once: true, amount: 0.2 }}
                  >
                    <div className="resume-panel-head">
                      <div>
                        <h3 className="resume-panel-name">{profile.name}</h3>
                        <div className="resume-panel-meta">
                          {profile.phone} · {profile.email} · Noida, Uttar Pradesh · B.Tech CSE
                          (2024–2028)
                        </div>
                      </div>
                      <div className="hanko-mini" style={{ width: 44, height: 44, fontSize: 22 }}>
                        履
                      </div>
                    </div>

                    <div className="resume-summary-grid">
                      <div className="resume-mini-col">
                        <h4>EXPERIENCE</h4>
                        <ul>
                          <li>
                            <strong>Data Science Intern</strong> — Thiranex (Jun 2026)
                          </li>
                          <li>
                            <strong>AI Trainer &amp; Annotator</strong> — CrowdGen / Appen (Jan
                            2025 – Present)
                          </li>
                        </ul>
                      </div>
                      <div className="resume-mini-col">
                        <h4>FLAGSHIP BUILDS</h4>
                        <ul>
                          <li>IndustrialSense (Edge AI / SCADA Digital Twin)</li>
                          <li>OptiPulse AI (rPPG Biometrics / ONNX)</li>
                          <li>Audio Loopback AI Transcriber (WASAPI / Gemini)</li>
                          <li>DTU AI Suite (12+ Models, Top 5%)</li>
                          <li>Apex Retail Financial SQL Analysis</li>
                        </ul>
                      </div>
                      <div className="resume-mini-col">
                        <h4>DISTINCTIONS</h4>
                        <ul>
                          <li>Codesprint 2026 Hackathon Finalist</li>
                          <li>Top 5% — DTU Deep Learning School</li>
                          <li>IIT Ropar Research Shortlist (200+ pool)</li>
                          <li>5 Verified Certifications (IBM, Google, DTU, Simplilearn, HackerRank)</li>
                        </ul>
                      </div>
                    </div>

                    <div className="resume-actions">
                      <button type="button" className="btn btn--ink" onClick={() => openResume(false)}>
                        <span>Open Interactive Resume / CV</span>
                        <ArrowRight size={14} />
                      </button>
                      <button type="button" className="btn btn--terracotta" onClick={() => openResume(true)}>
                        <span>Print / Save as PDF</span>
                      </button>
                    </div>
                  </motion.div>
                </div>
              </section>

              {/* CH.07 — SUMMON / CONTACT & DISPATCH FORM */}
              <ContactDispatch
                onCopy={showToast}
                onOpenResume={openResume}
                onTipUpdate={handleChapterTip}
              />
            </main>

            <footer className="footer-bar">
              <span>© 2026 PRIYANSHU SAHU · THE INK CHRONICLE (REACT)</span>
              <span>TERRACOTTA #A54E46 · CHARCOAL #28282A · LINEN #F4EDDE · SUMI INK #0D0D0E</span>
            </footer>
          </motion.div>
        )}
      </AnimatePresence>

      <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />

      <AnimatePresence>
        {toast && (
          <motion.div
            className="toast is-visible"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            role="status"
            aria-live="polite"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
