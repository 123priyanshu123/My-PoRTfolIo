import React, { useEffect, useRef } from 'react';
import { SaigonWord } from './SaigonWord';
import { PosterAsterisk } from './PosterAsterisk';

/**
 * Scroll-scrubbed SAIGON chapter banner with zero React re-renders per frame.
 * Continuously damps wheel/scroll progress in a single rAF loop so every letter
 * flows effortlessly like wet black sumi-e ink across washi paper.
 */
export function ChapterHeader({
  kanji,
  index,
  kicker,
  title,
  meta,
  dark = false,
  terracotta = false,
  stampBg,
  onTipUpdate,
}) {
  const headRef = useRef(null);
  const saigonRef = useRef(null);
  const barRef = useRef(null);
  const tipCallbackRef = useRef(onTipUpdate);

  useEffect(() => {
    tipCallbackRef.current = onTipUpdate;
  }, [onTipUpdate]);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      saigonRef.current?.setProgress(1, false);
      if (barRef.current) barRef.current.style.transform = 'scaleX(1)';
      return;
    }

    let raf = null;
    let currentP = 0;
    let targetP = 0;
    let lastTime = performance.now();
    let isRunning = false;

    function computeTarget() {
      if (!headRef.current) return 0;
      const rect = headRef.current.getBoundingClientRect();
      const vh = window.innerHeight;
      const startY = vh * 0.92;
      const endY = vh * 0.34;
      return Math.max(0, Math.min(1, (startY - rect.top) / (startY - endY)));
    }

    function step(now) {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      targetP = computeTarget();
      const k = 1 - Math.exp(-9.5 * dt);
      currentP += (targetP - currentP) * k;

      if (Math.abs(targetP - currentP) < 0.001) {
        currentP = targetP;
      }

      const isWriting = currentP > 0.015 && currentP < 0.985;
      const tip = saigonRef.current?.setProgress(currentP, isWriting) ?? null;

      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${currentP.toFixed(4)})`;
      }

      if (tipCallbackRef.current) {
        tipCallbackRef.current(title, isWriting ? tip : null);
      }

      if (Math.abs(targetP - currentP) >= 0.001) {
        raf = requestAnimationFrame(step);
      } else {
        isRunning = false;
        raf = null;
      }
    }

    function kick() {
      if (!isRunning) {
        isRunning = true;
        lastTime = performance.now();
        raf = requestAnimationFrame(step);
      }
    }

    // Set initial resting value immediately without jumping
    targetP = computeTarget();
    currentP = targetP;
    saigonRef.current?.setProgress(currentP, false);
    if (barRef.current) {
      barRef.current.style.transform = `scaleX(${currentP.toFixed(4)})`;
    }

    window.addEventListener('scroll', kick, { passive: true });
    window.addEventListener('resize', kick);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      if (tipCallbackRef.current) tipCallbackRef.current(title, null);
      window.removeEventListener('scroll', kick);
      window.removeEventListener('resize', kick);
    };
  }, [title]);

  const strokeColor = dark ? '#F4EDDE' : '#0D0D0E';
  const ghostColor = dark
    ? 'rgba(244, 237, 222, 0.14)'
    : terracotta
      ? 'rgba(40, 40, 42, 0.18)'
      : 'rgba(40, 40, 42, 0.09)';

  return (
    <div ref={headRef} className="chapter-head">
      <div className="chapter-num-stamp" style={stampBg ? { background: stampBg } : undefined}>
        <div>
          <span className="kanji">{kanji}</span>
          <span className="idx">{index}</span>
        </div>
      </div>

      <div className="chapter-title-block">
        <div className="chapter-kicker">{kicker}</div>
        <div className="chapter-saigon">
          <SaigonWord
            ref={saigonRef}
            text={title}
            progress={0}
            color={strokeColor}
            ghostColor={ghostColor}
            filterId={dark ? 'ink-light-filter' : 'ink-brush-filter'}
            strokeWidth={terracotta ? 11.5 : 11}
          />
        </div>
      </div>

      <div className="chapter-meta">
        <PosterAsterisk spin={terracotta} />
        <span>{meta}</span>
      </div>

      <div
        ref={barRef}
        className="chapter-ink-progress"
        style={{
          transform: 'scaleX(0)',
          background: dark ? '#A54E46' : '#0D0D0E',
        }}
      />
    </div>
  );
}
