import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef } from 'react';
import { layoutSaigon } from '../utils/saigonGlyphs';

/**
 * Renders any display title in the exact SAIGON vector typeface.
 * Supports both declarative `progress` (0..1) and zero-rerender imperative control
 * via ref: `ref.current.setProgress(p)` returns the exact live stroke tip `{ x, y } | null`
 * in the same frame so the bamboo brush stays locked pixel-for-pixel to the ink edge.
 */
export const SaigonWord = forwardRef(function SaigonWord(
  {
    text,
    progress = 1,
    color = '#0D0D0E',
    strokeWidth = 11,
    tracking = 10,
    ghost = true,
    ghostColor = 'rgba(40, 40, 42, 0.09)',
    filterId = 'ink-brush-filter',
    className = '',
  },
  ref
) {
  const layout = useMemo(() => layoutSaigon(text, tracking), [text, tracking]);
  const pathRefs = useRef([]);
  const lengthsRef = useRef([]);
  const totalLenRef = useRef(1);
  const lastProgressRef = useRef(progress);

  const applyProgress = useCallback((rawP, computeTip = false) => {
    const p = Math.max(0, Math.min(1, rawP));
    lastProgressRef.current = p;

    const lengths = lengthsRef.current;
    const totalLen = totalLenRef.current || 1;
    const targetLen = p * totalLen;
    let cum = 0;
    let activeTip = null;

    for (let i = 0; i < pathRefs.current.length; i++) {
      const el = pathRefs.current[i];
      if (!el) continue;
      const len = lengths[i] || 100;

      if (targetLen >= cum + len) {
        el.style.strokeDashoffset = '0';
      } else if (targetLen <= cum) {
        el.style.strokeDashoffset = `${len}`;
      } else {
        const local = targetLen - cum;
        el.style.strokeDashoffset = `${len - local}`;
        if (computeTip) {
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
            // ignore detached SVG matrices
          }
        }
      }
      cum += len;
    }

    return activeTip;
  }, []);

  useEffect(() => {
    const lengths = [];
    let total = 0;
    pathRefs.current.forEach((el) => {
      if (!el) {
        lengths.push(0);
        return;
      }
      let len = 100;
      try {
        len = el.getTotalLength();
      } catch {
        len = 100;
      }
      el.style.strokeDasharray = `${len} ${len}`;
      lengths.push(len);
      total += len;
    });
    lengthsRef.current = lengths;
    totalLenRef.current = total || 1;
    applyProgress(lastProgressRef.current, false);
  }, [layout, applyProgress]);

  useEffect(() => {
    applyProgress(progress, false);
  }, [progress, applyProgress]);

  useImperativeHandle(
    ref,
    () => ({
      setProgress: (p, computeTip = true) => applyProgress(p, computeTip),
    }),
    [applyProgress]
  );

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
});
