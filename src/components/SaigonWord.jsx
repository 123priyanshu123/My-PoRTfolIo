import React, { useEffect, useMemo, useRef } from 'react';
import { layoutSaigon } from '../utils/saigonGlyphs';

/**
 * Renders any display title in the exact SAIGON vector typeface from the user's reference.
 * Pass `progress` (0..1) to scrub every stroke sequentially in pure black sumi-e ink.
 * Optionally calls `onTipMove({ x, y } | null)` with the live viewport position of the active stroke tip.
 */
export function SaigonWord({
  text,
  progress = 1,
  color = '#0D0D0E',
  strokeWidth = 11,
  tracking = 10,
  ghost = true,
  ghostColor = 'rgba(40, 40, 42, 0.09)',
  filterId = 'ink-brush-filter',
  className = '',
  onTipMove,
}) {
  const layout = useMemo(() => layoutSaigon(text, tracking), [text, tracking]);
  const pathRefs = useRef([]);
  const lengthsRef = useRef([]);

  useEffect(() => {
    lengthsRef.current = pathRefs.current.map((el) => {
      if (!el) return 0;
      try {
        return el.getTotalLength();
      } catch {
        return 100;
      }
    });
  }, [layout]);

  useEffect(() => {
    const p = Math.max(0, Math.min(1, progress));
    const lengths = lengthsRef.current;
    const totalLen = lengths.reduce((a, b) => a + b, 0) || 1;
    const targetLen = p * totalLen;
    let cum = 0;
    let activeTip = null;

    pathRefs.current.forEach((el, i) => {
      if (!el) return;
      const len = lengths[i] || 100;
      el.style.strokeDasharray = `${len} ${len}`;
      if (targetLen >= cum + len) {
        el.style.strokeDashoffset = '0';
      } else if (targetLen <= cum) {
        el.style.strokeDashoffset = `${len}`;
      } else {
        const local = targetLen - cum;
        el.style.strokeDashoffset = `${len - local}`;
        if (onTipMove) {
          try {
            const pt = el.getPointAtLength(local);
            const ctm = el.getScreenCTM();
            if (ctm) {
              activeTip = {
                x: ctm.a * pt.x + ctm.c * pt.y + ctm.e,
                y: ctm.b * pt.x + ctm.d * pt.y + ctm.f,
              };
            }
          } catch {
            // ignore SVG matrix failures when detached
          }
        }
      }
      cum += len;
    });

    if (onTipMove) {
      onTipMove(activeTip);
    }
  }, [progress, layout, onTipMove]);

  return (
    <svg
      viewBox={`0 0 ${layout.maxW} ${layout.totalH}`}
      className={`saigon-svg ${className}`.trim()}
      role="img"
      aria-label={text}
      preserveAspectRatio="xMinYMid meet"
    >
      <g filter={filterId ? `url(#${filterId})` : undefined}>
        {layout.strokes.map((s, idx) => (
          <g key={s.key} transform={`translate(${s.tx}, ${s.ty})`} data-glyph={s.ch}>
            {ghost && (
              <path
                d={s.d}
                fill="none"
                stroke={ghostColor}
                strokeWidth={strokeWidth}
                strokeLinecap={s.linecap}
                strokeLinejoin="miter"
                strokeMiterlimit="3"
              />
            )}
            <path
              ref={(el) => {
                pathRefs.current[idx] = el;
              }}
              d={s.d}
              fill="none"
              stroke={color}
              strokeWidth={strokeWidth}
              strokeLinecap={s.linecap}
              strokeLinejoin="miter"
              strokeMiterlimit="3"
              className="saigon-stroke"
            />
          </g>
        ))}
      </g>
    </svg>
  );
}
