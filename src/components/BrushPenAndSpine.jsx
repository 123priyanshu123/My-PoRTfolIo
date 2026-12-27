import React, { useEffect, useRef } from 'react';
import { CHAPTERS } from '../data/portfolioData';

/**
 * Persistent left-edge manuscript ink spine with clickable chapter stamp pips
 * and a silky-smooth, frame-rate-independent bamboo sumi-e calligraphy brush pen.
 * Uses dt-normalized exponential smoothing + velocity tilt + natural pen lift/press.
 */
export function BrushPenAndSpine({
  scrollProgress,
  scrollVelocity,
  activeChapterId,
  brushTipRef,
  introActiveRef,
}) {
  const spinePathRef = useRef(null);
  const spineSvgRef = useRef(null);
  const brushElRef = useRef(null);
  const lenRef = useRef(0);
  const stateRef = useRef({
    x: 28,
    y: 120,
    vx: 0,
    vy: 0,
    angle: -10,
    lift: 0, // 0 = pressed on paper, 1 = slightly lifted while gliding between targets
    smoothPct: 0,
  });

  useEffect(() => {
    if (spinePathRef.current) {
      const len = spinePathRef.current.getTotalLength();
      lenRef.current = len;
      spinePathRef.current.style.strokeDasharray = `${len} ${len}`;
      const initPct = scrollProgress.current || 0;
      stateRef.current.smoothPct = initPct;
      spinePathRef.current.style.strokeDashoffset = `${len * (1 - initPct)}`;
    }
  }, [scrollProgress]);

  useEffect(() => {
    let raf = null;
    let lastTime = performance.now();

    function tick(now) {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const s = stateRef.current;

      // Fluidly damp the vertical ink spine progress so wheel ticks glide continuously
      const rawPct = Math.max(0, Math.min(1, scrollProgress.current || 0));
      const spineFollow = 1 - Math.exp(-11 * dt);
      s.smoothPct += (rawPct - s.smoothPct) * spineFollow;
      if (Math.abs(rawPct - s.smoothPct) < 0.0002) s.smoothPct = rawPct;

      let spineTip = { x: window.innerWidth <= 820 ? 18 : 28, y: 120 };
      if (spinePathRef.current && spineSvgRef.current && lenRef.current > 0) {
        spinePathRef.current.style.strokeDashoffset = `${lenRef.current * (1 - s.smoothPct)}`;
        try {
          const pt = spinePathRef.current.getPointAtLength(s.smoothPct * lenRef.current);
          const rect = spineSvgRef.current.getBoundingClientRect();
          spineTip = {
            x: rect.left + (pt.x / 56) * rect.width,
            y: rect.top + (pt.y / 1000) * rect.height,
          };
        } catch {
          // ignore
        }
      }

      const customTip = brushTipRef.current;
      const isIntro = introActiveRef.current;
      const target = customTip || spineTip;

      // Critically-damped style pursuit — crisp during active writing, silky when gliding
      const stiffness = isIntro ? 24 : customTip ? 20 : 12;
      const k = 1 - Math.exp(-stiffness * dt);
      const dx = target.x - s.x;
      const dy = target.y - s.y;
      const dist = Math.hypot(dx, dy);

      const prevX = s.x;
      const prevY = s.y;
      s.x += dx * k;
      s.y += dy * k;

      // Instantaneous smoothed velocity for natural wrist tilt
      const instVx = (s.x - prevX) / dt;
      const instVy = (s.y - prevY) / dt;
      const velBlend = 1 - Math.exp(-14 * dt);
      s.vx += (instVx - s.vx) * velBlend;
      s.vy += (instVy - s.vy) * velBlend;

      // Subtle pen lift when traveling long distances between strokes or switching back to spine
      const targetLift = Math.min(1, Math.max(0, (dist - 24) / 140));
      s.lift += (targetLift - s.lift) * (1 - Math.exp(-10 * dt));

      const scrollVel = scrollVelocity.current || 0;
      const wristFlow = Math.max(-16, Math.min(16, s.vx * 0.014));
      const targetTilt = isIntro
        ? -6 + wristFlow * 0.65 + Math.sin(now * 0.008) * 1.6
        : customTip
          ? -5 + wristFlow * 0.75
          : -10 + Math.max(-16, Math.min(16, scrollVel * 0.28)) + wristFlow * 0.2;
      s.angle += (targetTilt - s.angle) * (1 - Math.exp(-12 * dt));

      if (brushElRef.current) {
        const ox = window.innerWidth <= 820 ? 7 : 10;
        const oy = window.innerWidth <= 820 ? 69 : 100;
        const scale = 1 + s.lift * 0.07;
        const liftY = -s.lift * 6;
        const opacity = 0.96 - s.lift * 0.14;
        brushElRef.current.style.transform = `translate3d(${(s.x - ox).toFixed(2)}px, ${(s.y - oy + liftY).toFixed(2)}px, 0) rotate(${s.angle.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
        brushElRef.current.style.opacity = opacity.toFixed(3);
      }

      raf = requestAnimationFrame(tick);
    }

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [scrollProgress, scrollVelocity, brushTipRef, introActiveRef]);

  const activeChapter = CHAPTERS.find((c) => c.id === activeChapterId) || CHAPTERS[0];

  return (
    <>
      <aside className="ink-spine" aria-label="Chapter scroll rail">
        <svg
          ref={spineSvgRef}
          className="ink-spine-svg"
          viewBox="0 0 56 1000"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            className="ink-spine-track"
            d="M 28 0 C 26 220, 31 460, 27 720 C 25 850, 29 940, 28 1000"
          />
          <path
            ref={spinePathRef}
            className="ink-spine-fill"
            d="M 28 0 C 26 220, 31 460, 27 720 C 25 850, 29 940, 28 1000"
          />
        </svg>

        <nav className="spine-pips" aria-label="Quick jump chapters">
          {CHAPTERS.map((ch) => (
            <a
              key={ch.id}
              href={`#${ch.id}`}
              className={`spine-pip ${activeChapterId === ch.id ? 'is-active' : ''}`}
              title={`${ch.num} ${ch.label}`}
              aria-label={`Jump to ${ch.label}`}
            >
              <span className="spine-pip-dot" />
              <span className="spine-pip-tip">{ch.num} · {ch.label}</span>
            </a>
          ))}
        </nav>
      </aside>

      <div className="spine-chapter-label" aria-hidden="true">
        {activeChapter.num} · {activeChapter.label}
      </div>

      {/* Live Floating Sumi-e Calligraphy Brush Pen */}
      <div ref={brushElRef} className="floating-brush" aria-hidden="true">
        <svg viewBox="0 0 84 110" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M 74 6 L 27 77 L 19 71 L 66 1 Z" fill="#28282A" stroke="#0D0D0E" strokeWidth="1.5" />
          <line x1="57" y1="15" x2="65" y2="21" stroke="#F4EDDE" strokeWidth="1.8" opacity="0.72" />
          <line x1="40" y1="41" x2="48" y2="47" stroke="#F4EDDE" strokeWidth="1.8" opacity="0.56" />
          <path d="M 32 70 L 23 82 L 15 76 L 24 64 Z" fill="#A54E46" stroke="#0D0D0E" strokeWidth="1.5" />
          <path d="M 23 82 L 15 76 L 12 81 L 20 87 Z" fill="#F4EDDE" stroke="#0D0D0E" strokeWidth="1.3" />
          <path d="M 12 81 C 9 86, 8 92, 10 100 C 15 95, 19 91, 20 87 Z" fill="#0D0D0E" />
          <path d="M 13 84 C 11 89, 11 93, 11 96" stroke="#F4EDDE" strokeWidth="0.85" opacity="0.4" strokeLinecap="round" />
        </svg>
      </div>
    </>
  );
}
