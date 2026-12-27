import React, { useEffect, useRef, useState } from 'react';
import { SaigonWord } from './SaigonWord';
import { PosterAsterisk } from './PosterAsterisk';

/**
 * Scroll-scrubbed SAIGON chapter banner.
 * As the user scrolls the header through the viewport, every letter is literally
 * written stroke-by-stroke in black sumi-e ink while sending the active nib tip
 * coordinate to the floating bamboo brush pen.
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
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setProgress(1);
      return;
    }

    let raf = null;
    function update() {
      raf = null;
      if (!headRef.current) return;
      const rect = headRef.current.getBoundingClientRect();
      const vh = window.innerHeight;
      const startY = vh * 0.92;
      const endY = vh * 0.36;
      const next = Math.max(0, Math.min(1, (startY - rect.top) / (startY - endY)));
      setProgress(next);
    }

    function onScroll() {
      if (raf) return;
      raf = requestAnimationFrame(update);
    }

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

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
            text={title}
            progress={progress}
            color={strokeColor}
            ghostColor={ghostColor}
            filterId={dark ? 'ink-light-filter' : 'ink-brush-filter'}
            strokeWidth={terracotta ? 11.5 : 11}
            onTipMove={(tip) => {
              if (onTipUpdate) {
                onTipUpdate(title, progress > 0.02 && progress < 0.99 ? tip : null);
              }
            }}
          />
        </div>
      </div>

      <div className="chapter-meta">
        <PosterAsterisk spin={terracotta} />
        <span>{meta}</span>
      </div>

      <div
        className="chapter-ink-progress"
        style={{
          transform: `scaleX(${progress})`,
          background: dark ? '#A54E46' : '#0D0D0E',
        }}
      />
    </div>
  );
}
