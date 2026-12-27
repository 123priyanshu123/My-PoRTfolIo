import React, { useEffect, useRef } from 'react';
import { CHAPTERS } from '../data/portfolioData';

/**
 * Persistent left-edge manuscript ink spine with clickable chapter stamp pips
 * and the live floating bamboo sumi-e calligraphy brush pen following the active ink tip.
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
  const stateRef = useRef({ x: 28, y: 120, angle: -10 });

  useEffect(() => {
    if (spinePathRef.current) {
      const len = spinePathRef.current.getTotalLength();
      lenRef.current = len;
      spinePathRef.current.style.strokeDasharray = `${len} ${len}`;
      spinePathRef.current.style.strokeDashoffset = `${len * (1 - (scrollProgress.current || 0))}`;
    }
  }, []);

  useEffect(() => {
    let raf = null;
    function tick() {
      const pct = Math.max(0, Math.min(1, scrollProgress.current));
      let spineTip = { x: window.innerWidth <= 820 ? 18 : 28, y: 120 };

      if (spinePathRef.current && spineSvgRef.current && lenRef.current > 0) {
        spinePathRef.current.style.strokeDashoffset = `${lenRef.current * (1 - pct)}`;
        try {
          const pt = spinePathRef.current.getPointAtLength(pct * lenRef.current);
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
      const target = customTip || spineTip;
      const vel = scrollVelocity.current || 0;
      const isIntro = introActiveRef.current;
      const targetTilt = isIntro
        ? -6 + Math.sin(performance.now() * 0.018) * 3.5
        : Math.max(-22, Math.min(22, vel * 0.38)) - (customTip ? 4 : 10);

      const s = stateRef.current;
      const lerp = isIntro ? 0.52 : 0.34;
      s.x += (target.x - s.x) * lerp;
      s.y += (target.y - s.y) * lerp;
      s.angle += (targetTilt - s.angle) * 0.25;

      if (brushElRef.current) {
        const ox = window.innerWidth <= 820 ? 7 : 10;
        const oy = window.innerWidth <= 820 ? 69 : 100;
        brushElRef.current.style.transform = `translate3d(${s.x - ox}px, ${s.y - oy}px, 0) rotate(${s.angle}deg)`;
        brushElRef.current.style.opacity = '0.96';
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

        {/* Interactive chapter jump pips */}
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
