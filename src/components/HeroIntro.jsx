import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, FileText } from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolioData';
import { SaigonWord } from './SaigonWord';
import { PosterAsterisk } from './PosterAsterisk';
import { playBrushWhisper, playStampThud } from '../utils/brushAudio';

/**
 * Opening Japanese/Korean game Main Character Intro cutscene.
 * Drives the Ensō ring and PRIYANSHU SAHU strokes imperatively via refs
 * for buttery 60–120fps calligraphy with zero per-frame React re-renders.
 */
export function HeroIntro({
  replayToken,
  soundEnabled,
  onOpenResume,
  onHeroTip,
  introActiveRef,
}) {
  const { profile } = PORTFOLIO_DATA;
  const ensoRef = useRef(null);
  const firstRef = useRef(null);
  const lastRef = useRef(null);
  const portraitRef = useRef(null);
  const soundEnabledRef = useRef(soundEnabled);
  const onHeroTipRef = useRef(onHeroTip);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    onHeroTipRef.current = onHeroTip;
  }, [onHeroTip]);

  const [stamped, setStamped] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [slashDone, setSlashDone] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  useEffect(() => {
    const ensoEl = ensoRef.current;
    let ensoLen = 900;
    if (ensoEl) {
      try {
        ensoLen = ensoEl.getTotalLength();
      } catch {
        ensoLen = 900;
      }
      ensoEl.style.strokeDasharray = `${ensoLen} ${ensoLen}`;
    }

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      if (ensoEl) ensoEl.style.strokeDashoffset = '0';
      firstRef.current?.setProgress(1, false);
      lastRef.current?.setProgress(1, false);
      setStamped(true);
      setRevealed(true);
      setSlashDone(true);
      introActiveRef.current = false;
      return;
    }

    let raf = null;
    let didSlash = false;
    let didStamp = false;
    let didReveal = false;

    introActiveRef.current = true;
    setStamped(false);
    setRevealed(false);
    setSlashDone(false);

    if (ensoEl) ensoEl.style.strokeDashoffset = `${ensoLen}`;
    firstRef.current?.setProgress(0, false);
    lastRef.current?.setProgress(0, false);

    const start = performance.now();

    const easeSmooth = (p) =>
      p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;

    function finishCleanly() {
      if (ensoEl) ensoEl.style.strokeDashoffset = '0';
      firstRef.current?.setProgress(1, false);
      lastRef.current?.setProgress(1, false);
      setSlashDone(true);
      setStamped(true);
      setRevealed(true);
      introActiveRef.current = false;
      onHeroTipRef.current?.(null);
    }

    function tick(now) {
      // If user scrolls down mid-intro, finish immediately so nothing stays hidden
      if (window.scrollY > 90) {
        finishCleanly();
        return;
      }

      const t = now - start;

      if (!didSlash && t >= 420) {
        didSlash = true;
        setSlashDone(true);
      }

      // 1. Ensō black-ink ring sweeps smoothly around the portrait axis
      if (ensoEl) {
        const ep = Math.max(0, Math.min(1, (t - 120) / 1150));
        const ee = 1 - Math.pow(1 - ep, 3);
        ensoEl.style.strokeDashoffset = `${ensoLen * (1 - ee)}`;
      }

      // 2. Write PRIYANSHU stroke-by-stroke & capture exact nib coordinate
      const fp = Math.max(0, Math.min(1, (t - 260) / 1380));
      const fe = easeSmooth(fp);
      const tipFirst = firstRef.current?.setProgress(fe, fp > 0 && fp < 1) ?? null;
      if (fp > 0 && fp < 1) playBrushWhisper(soundEnabledRef.current, 0.022);

      // 3. Write SAHU stroke-by-stroke seamlessly after PRIYANSHU
      const lp = Math.max(0, Math.min(1, (t - 1460) / 760));
      const le = easeSmooth(lp);
      const tipLast = lastRef.current?.setProgress(le, lp > 0 && lp < 1) ?? null;
      if (lp > 0 && lp < 1) playBrushWhisper(soundEnabledRef.current, 0.026);

      // Lock bamboo brush nib directly to whichever word is actively writing
      onHeroTipRef.current?.(tipLast || tipFirst);

      // 4. Stamp the terracotta Hanko seal
      if (!didStamp && t >= 2160) {
        didStamp = true;
        setStamped(true);
        playStampThud(soundEnabledRef.current);
      }

      // 5. Reveal role strip, tagline, CTAs & RPG mastery bars
      if (!didReveal && t >= 2240) {
        didReveal = true;
        setRevealed(true);
      }

      if (t < 2520) {
        raf = requestAnimationFrame(tick);
      } else {
        finishCleanly();
      }
    }

    raf = requestAnimationFrame(tick);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      introActiveRef.current = false;
      onHeroTipRef.current?.(null);
    };
  }, [replayToken, introActiveRef]);

  function handlePortraitMove(e) {
    if (!portraitRef.current) return;
    const r = portraitRef.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    setTilt({ rx: -py * 7, ry: px * 9 });
  }

  return (
    <section id="prologue" className="hero">
      {/* Dramatic opening ink-curtain slash (game title card reveal) */}
      <motion.div
        className="hero-slash-curtain"
        initial={{ scaleY: 1 }}
        animate={{ scaleY: slashDone ? 0 : 1 }}
        transition={{ duration: 0.62, ease: [0.77, 0, 0.175, 1] }}
        aria-hidden="true"
      >
        <span className="hero-slash-kanji">墨の伝記</span>
      </motion.div>

      <div className="hero-left">
        <svg className="hero-enso" viewBox="0 0 400 400" aria-hidden="true">
          <path
            ref={ensoRef}
            d="M 215 44 C 118 38, 42 114, 44 210 C 46 308, 128 368, 224 358 C 314 348, 368 272, 354 182 C 344 114, 294 64, 232 48"
          />
        </svg>

        <div className="hero-topbar">
          <div className="intro-eyebrow">
            <span className="kanji-tag">{profile.jpTitle}</span>
            <span>// MAIN CHARACTER INTRO · PROLOGUE</span>
          </div>
          <div className="intro-status">
            <span className="intro-status-dot" />
            <span>OPEN FOR AI / DATA ROLES · 2026</span>
          </div>
        </div>

        <div className="hero-title-wrap">
          <div className="hero-name-first">
            <SaigonWord
              ref={firstRef}
              text={profile.firstName}
              progress={0}
              color="#0D0D0E"
              strokeWidth={11.5}
              tracking={9}
            />
          </div>

          <div className="hero-name-row">
            <div className="hero-name-last">
              <SaigonWord
                ref={lastRef}
                text={profile.lastName}
                progress={0}
                color="#0D0D0E"
                strokeWidth={12}
                tracking={11}
              />
            </div>

            <motion.div
              className="hero-hanko"
              initial={{ opacity: 0, scale: 1.7, rotate: -18 }}
              animate={
                stamped
                  ? { opacity: 1, scale: 1, rotate: -4 }
                  : { opacity: 0, scale: 1.7, rotate: -18 }
              }
              transition={{ type: 'spring', stiffness: 360, damping: 18 }}
              aria-label="Hanko seal PS"
            >
              <div className="hero-hanko-inner">
                <span className="hero-hanko-kanji">{profile.jpSeal}</span>
                <span className="hero-hanko-sub">P·SAHU</span>
              </div>
            </motion.div>
          </div>
        </div>

        <motion.div
          className="hero-role-strip"
          initial={{ opacity: 0, x: -24 }}
          animate={revealed ? { opacity: 1, x: 0 } : { opacity: 0, x: -24 }}
          transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="hero-role-kr">데이터 사이언티스트</span>
          <span className="hero-role-main">{profile.classTitle}</span>
        </motion.div>

        <motion.p
          className="hero-tagline"
          initial={{ opacity: 0, y: 14 }}
          animate={revealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
          transition={{ duration: 0.55, delay: 0.08 }}
        >
          {profile.tagline}
        </motion.p>

        <motion.div
          className="hero-menu"
          initial={{ opacity: 0, y: 16 }}
          animate={revealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
          transition={{ duration: 0.5, delay: 0.14 }}
        >
          <a href="#projects" className="btn btn--ink">
            <span>Enter Armory ({PORTFOLIO_DATA.projects.length})</span>
            <ArrowRight size={14} />
          </a>
          <button type="button" onClick={() => onOpenResume(false)} className="btn btn--terracotta">
            <FileText size={14} />
            <span>Open Resume / CV</span>
          </button>
          <a href={profile.github} target="_blank" rel="noopener noreferrer" className="btn btn--linen">
            <span>GitHub</span>
            <ArrowUpRight size={14} />
          </a>
          <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="btn btn--linen">
            <span>LinkedIn</span>
            <ArrowUpRight size={14} />
          </a>
        </motion.div>

        <motion.div
          className="hero-meta-bar"
          initial={{ opacity: 0 }}
          animate={revealed ? { opacity: 1 } : { opacity: 0 }}
          transition={{ duration: 0.5, delay: 0.24 }}
        >
          <span>NOIDA, UTTAR PRADESH</span>
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
          <a href={`tel:${profile.phone}`}>{profile.phone}</a>
          <span>SCROLL ↓ TO WRITE THE MANUSCRIPT</span>
        </motion.div>
      </div>

      {/* Right Terracotta + Charcoal Game Character Card */}
      <div className="hero-right">
        <div
          className="portrait-stage"
          onMouseMove={handlePortraitMove}
          onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
        >
          <span className="portrait-vertical-jp" aria-hidden="true">主人公紹介</span>
          <PosterAsterisk spin className="portrait-asterisk" />

          <motion.div
            ref={portraitRef}
            className="portrait-frame"
            animate={{ rotateX: tilt.rx, rotateY: tilt.ry }}
            transition={{ type: 'spring', stiffness: 260, damping: 22 }}
            style={{ transformStyle: 'preserve-3d' }}
          >
            <img src={profile.avatar} alt="Priyanshu Sahu portrait" />
            <div className="portrait-badge">NO.01 // PRIYANSHU SAHU</div>
          </motion.div>
        </div>

        <div className="character-stats-card">
          <div className="character-stats-head">
            <span>CHARACTER SHEET // VER.2026</span>
            <span>B.TECH CSE &apos;28</span>
          </div>

          <div className="mastery-list">
            {profile.masteryBars.map((bar, i) => (
              <div className="mastery-item" key={bar.name}>
                <div className="mastery-top">
                  <span className="mastery-name">{bar.name}</span>
                  <span className="mastery-tag">{bar.tag}</span>
                </div>
                <div className="mastery-track">
                  <motion.div
                    className="mastery-fill"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: revealed ? bar.level / 100 : 0 }}
                    transition={{ duration: 0.85, delay: 0.15 + i * 0.1, ease: [0.22, 1, 0.36, 1] }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
