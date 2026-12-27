// Exact vector reconstruction of the SAIGON display typeface from the user's reference sheet.
// Designed on a 60 × 90 unit glyph cell (6×9 proportion grid, stroke weight ~11 units).
// Every glyph is built from clean centerline stroke paths so SVG stroke-dashoffset can
// literally draw each letter with a black sumi-e ink brush pen as the user scrolls!

(function (global) {
  const CELL_W = 60;
  const CELL_H = 90;
  const SW = 10.5;

  // Centerline stroke definitions for each glyph on a 0..60 x 0..90 grid.
  // Inner visual margin: x in [8, 52], y in [8, 82].
  // Carefully matching the exact swooping arches, flat bases, and stencil geometry of SAIGON.
  const GLYPHS = {
    A: {
      w: 56,
      strokes: [
        // Left curved arch rising into top-right flat peak, descending down right vertical stem
        'M 9 82 L 9 48 C 9 20, 26 9, 47 9 L 47 82',
        // Mid horizontal crossbar connecting arch to right stem
        'M 10 47 L 47 47',
      ],
    },
    B: {
      w: 56,
      strokes: [
        // Left vertical spine + flat bottom bar
        'M 9 9 L 9 82 L 47 82',
        // Top flat bar + upper curved bowl into middle waist
        'M 9 9 L 45 9 C 45 30, 32 42, 16 42',
        // Lower curved bowl descending to bottom-right
        'M 16 42 C 36 42, 47 56, 47 82',
      ],
    },
    C: {
      w: 54,
      strokes: [
        // Curved top-left arch descending straight to flat bottom bar
        'M 46 9 C 24 9, 9 24, 9 48 L 9 82 L 46 82',
      ],
    },
    D: {
      w: 56,
      strokes: [
        // Left spine + top flat bar + right curved top-right corner down to flat bottom
        'M 9 82 L 9 9 L 47 9 L 47 44 C 47 68, 33 82, 9 82',
      ],
    },
    E: {
      w: 54,
      strokes: [
        // Curved top arch sweeping down into straight left spine and flat bottom bar
        'M 46 9 C 23 9, 9 24, 9 48 L 9 82 L 46 82',
        // Mid horizontal bar
        'M 10 46 L 43 46',
      ],
    },
    F: {
      w: 52,
      strokes: [
        // Curved top arch sweeping down into left vertical stem
        'M 45 9 C 22 9, 9 24, 9 48 L 9 82',
        // Mid horizontal bar
        'M 10 46 L 42 46',
      ],
    },
    G: {
      w: 56,
      strokes: [
        // Curved top-left arch descending to flat bottom, rising up right inner hook
        'M 47 9 C 23 9, 9 24, 9 48 L 9 82 L 47 82 L 47 45 L 33 45',
      ],
    },
    H: {
      w: 56,
      strokes: [
        // Left vertical stem
        'M 9 9 L 9 82',
        // Right vertical stem
        'M 47 9 L 47 82',
        // Signature Saigon sweeping curved arch crossbar
        'M 9 54 C 15 36, 36 33, 47 44',
      ],
    },
    I: {
      w: 28,
      strokes: ['M 14 9 L 14 82'],
    },
    J: {
      w: 50,
      strokes: [
        // Right vertical stem curving smoothly left at bottom
        'M 41 9 L 41 48 C 41 70, 26 82, 8 82',
      ],
    },
    K: {
      w: 56,
      strokes: [
        // Left vertical stem
        'M 9 9 L 9 82',
        // Upper swooping curved arm
        'M 46 9 C 40 31, 27 44, 10 46',
        // Lower swooping curved leg
        'M 12 46 C 32 46, 46 59, 46 82',
      ],
    },
    L: {
      w: 52,
      strokes: [
        // Left vertical stem curving smoothly right at bottom
        'M 9 9 L 9 46 C 9 68, 23 82, 45 82',
      ],
    },
    M: {
      w: 64,
      strokes: [
        // Left vertical stem rising into signature curved dip across middle to right stem
        'M 9 82 L 9 9 C 19 9, 27 16, 32 28 C 37 16, 45 9, 55 9 L 55 82',
      ],
    },
    N: {
      w: 56,
      strokes: [
        // Left vertical stem curving cleanly over arch into right vertical stem
        'M 9 82 L 9 9 C 31 9, 47 22, 47 46 L 47 82',
      ],
    },
    O: {
      w: 56,
      strokes: [
        // Signature Saigon cut-corner tall oval
        'M 9 82 L 9 44 C 9 20, 24 9, 47 9 L 47 46 C 47 70, 32 82, 9 82',
      ],
    },
    P: {
      w: 54,
      strokes: [
        // Left vertical stem
        'M 9 82 L 9 44 C 9 21, 24 9, 45 9 C 45 36, 30 49, 9 49',
      ],
    },
    Q: {
      w: 58,
      strokes: [
        // Saigon tall capsule
        'M 9 82 L 9 44 C 9 20, 24 9, 47 9 L 47 46 C 47 70, 32 82, 9 82',
        // Sweeping diagonal tail at bottom right
        'M 29 63 C 38 72, 45 79, 52 84',
      ],
    },
    R: {
      w: 56,
      strokes: [
        // Left stem + curved upper arch
        'M 9 82 L 9 44 C 9 21, 24 9, 46 9 C 46 32, 31 45, 10 45',
        // Sweeping curved lower right leg
        'M 16 45 C 36 45, 47 58, 47 82',
      ],
    },
    S: {
      w: 56,
      strokes: [
        // Exact iconic Saigon S: top-right horizontal bar, sweeping left shoulder, curved belly, bottom-left horizontal bar
        'M 47 9 C 24 9, 10 22, 10 43 L 47 43 C 47 68, 32 82, 9 82',
      ],
    },
    T: {
      w: 56,
      strokes: [
        'M 8 9 L 48 9',
        'M 28 9 L 28 82',
      ],
    },
    U: {
      w: 56,
      strokes: [
        'M 9 9 L 9 50 C 9 72, 20 82, 28 82 C 36 82, 47 72, 47 50 L 47 9',
      ],
    },
    V: {
      w: 56,
      strokes: [
        // Left vertical down into curved sweep meeting right vertical stem
        'M 9 9 L 9 46 C 9 68, 25 82, 47 82 L 47 9',
      ],
    },
    W: {
      w: 64,
      strokes: [
        // Double-arch bottom Saigon W
        'M 9 9 L 9 82 C 20 82, 27 75, 32 62 C 37 75, 44 82, 55 82 L 55 9',
      ],
    },
    X: {
      w: 56,
      strokes: [
        // Opposing sweeping curved X strokes
        'M 9 9 C 9 36, 47 54, 47 82',
        'M 47 9 C 47 36, 9 54, 9 82',
      ],
    },
    Y: {
      w: 56,
      strokes: [
        // Curved left cup dropping to mid stem
        'M 9 9 L 9 29 C 9 42, 21 48, 47 48',
        // Right vertical curving smoothly left at bottom
        'M 47 9 L 47 48 C 47 70, 31 82, 9 82',
      ],
    },
    Z: {
      w: 56,
      strokes: [
        // Top bar curving into sweeping central fall and flat bottom bar
        'M 9 9 L 47 9 C 24 9, 10 26, 10 56 L 10 82 L 47 82',
      ],
    },
    '0': {
      w: 52,
      strokes: ['M 9 82 L 9 44 C 9 20, 22 9, 43 9 L 43 46 C 43 70, 30 82, 9 82'],
    },
    '1': {
      w: 36,
      strokes: ['M 12 22 C 18 17, 22 13, 24 9 L 24 82'],
    },
    '2': {
      w: 52,
      strokes: ['M 9 28 C 9 14, 22 9, 43 9 L 43 32 C 43 52, 24 62, 9 82 L 44 82'],
    },
    '3': {
      w: 52,
      strokes: ['M 9 9 L 43 9 L 43 44 L 18 44 M 43 44 C 43 68, 30 82, 9 82'],
    },
    '4': {
      w: 54,
      strokes: ['M 39 82 L 39 9 L 9 54 L 46 54'],
    },
    '5': {
      w: 52,
      strokes: ['M 44 9 L 10 9 L 10 44 L 31 44 C 40 44, 44 53, 44 64 C 44 76, 33 82, 9 82'],
    },
    '6': {
      w: 52,
      strokes: ['M 43 9 C 21 9, 9 24, 9 48 L 9 82 L 43 82 L 43 52 C 43 44, 34 42, 10 42'],
    },
    '7': {
      w: 52,
      strokes: ['M 9 9 L 44 9 C 44 36, 26 56, 20 82'],
    },
    '8': {
      w: 52,
      strokes: [
        'M 9 44 L 9 24 C 9 13, 20 9, 43 9 L 43 24 C 43 38, 32 44, 9 44',
        'M 9 44 C 9 44, 43 48, 43 64 C 43 76, 32 82, 9 82 L 9 44',
      ],
    },
    '9': {
      w: 52,
      strokes: ['M 43 44 L 10 44 L 10 9 L 43 9 L 43 48 C 43 70, 30 82, 9 82'],
    },
    '&': {
      w: 56,
      strokes: [
        'M 46 82 C 26 60, 12 44, 12 27 C 12 14, 23 9, 34 9 C 43 9, 46 18, 40 28 C 31 43, 9 50, 9 67 C 9 78, 19 82, 31 82 C 41 82, 48 73, 49 62',
      ],
    },
    '-': {
      w: 36,
      strokes: ['M 8 46 L 28 46'],
    },
    '.': {
      w: 22,
      strokes: ['M 11 74 L 11 82'],
    },
    '/': {
      w: 36,
      strokes: ['M 29 9 C 24 38, 14 60, 8 82'],
    },
    ':': {
      w: 22,
      strokes: ['M 11 28 L 11 36', 'M 11 68 L 11 76'],
    },
    ' ': {
      w: 28,
      strokes: [],
    },
  };

  /**
   * Renders a string as an inline SVG written in the exact SAIGON display typeface.
   * Each stroke carries `.saigon-stroke` so the scroll/intro ink engine can animate it
   * via stroke-dasharray & stroke-dashoffset like real sumi-e brush calligraphy!
   */
  function buildSaigonSVG(text, options = {}) {
    const {
      strokeColor = '#0D0D0E',
      strokeWidth = SW,
      tracking = 10,
      lineGap = 18,
      className = '',
      filterId = '',
      ariaLabel = text,
      align = 'left', // 'left' | 'center'
      ghost = false, // render subtle guide strokes underneath in linen/ink wash
      ghostColor = 'rgba(40, 40, 42, 0.08)',
    } = options;

    const lines = String(text).toUpperCase().split('\n');
    const lineMetrics = lines.map((line) => {
      let x = 0;
      const placed = [];
      for (const ch of line) {
        const g = GLYPHS[ch] || GLYPHS[' '];
        placed.push({ ch, g, x });
        x += g.w + tracking;
      }
      const totalW = Math.max(10, x - tracking);
      return { placed, totalW };
    });

    const maxW = Math.max(...lineMetrics.map((l) => l.totalW)) + 16;
    const totalH = lines.length * CELL_H + (lines.length - 1) * lineGap + 12;

    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', `0 0 ${maxW} ${totalH}`);
    svg.setAttribute('class', `saigon-svg ${className}`.trim());
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', ariaLabel.replace(/\n/g, ' '));
    svg.setAttribute('preserveAspectRatio', align === 'center' ? 'xMidYMid meet' : 'xMinYMid meet');

    const rootG = document.createElementNS(ns, 'g');
    if (filterId) {
      rootG.setAttribute('filter', `url(#${filterId})`);
    }
    svg.appendChild(rootG);

    let strokeOrder = 0;
    lineMetrics.forEach((lineObj, li) => {
      const offsetX =
        align === 'center' ? (maxW - lineObj.totalW) / 2 : 8;
      const offsetY = 6 + li * (CELL_H + lineGap);

      lineObj.placed.forEach(({ ch, g, x }) => {
        if (!g.strokes.length) return;
        const letterG = document.createElementNS(ns, 'g');
        letterG.setAttribute('transform', `translate(${offsetX + x}, ${offsetY})`);
        letterG.setAttribute('data-glyph', ch);

        g.strokes.forEach((d) => {
          if (ghost) {
            const ghostPath = document.createElementNS(ns, 'path');
            ghostPath.setAttribute('d', d);
            ghostPath.setAttribute('fill', 'none');
            ghostPath.setAttribute('stroke', ghostColor);
            ghostPath.setAttribute('stroke-width', strokeWidth);
            ghostPath.setAttribute('stroke-linecap', 'square');
            ghostPath.setAttribute('stroke-linejoin', 'miter');
            letterG.appendChild(ghostPath);
          }

          const path = document.createElementNS(ns, 'path');
          path.setAttribute('d', d);
          path.setAttribute('fill', 'none');
          path.setAttribute('stroke', strokeColor);
          path.setAttribute('stroke-width', strokeWidth);
          path.setAttribute('stroke-linecap', ch === 'S' || ch === 'C' || ch === 'J' || ch === 'L' || ch === 'Q' || ch === 'Y' ? 'butt' : 'square');
          path.setAttribute('stroke-linejoin', 'miter');
          path.setAttribute('stroke-miterlimit', '3');
          path.setAttribute('class', 'saigon-stroke');
          path.dataset.order = String(strokeOrder++);
          letterG.appendChild(path);
        });

        rootG.appendChild(letterG);
      });
    });

    return svg;
  }

  /**
   * Auto-hydrates every element with `[data-saigon]` into an inline SAIGON vector SVG.
   */
  function hydrateSaigonElements(root = document) {
    const nodes = root.querySelectorAll('[data-saigon]');
    nodes.forEach((el) => {
      if (el.dataset.saigonReady === '1') return;
      const text = (el.dataset.saigon || el.textContent || '').replace(/\\n/g, '\n');
      const color = el.dataset.saigonColor || '#0D0D0E';
      const sw = parseFloat(el.dataset.saigonWeight || String(SW));
      const tracking = parseFloat(el.dataset.saigonTracking || '10');
      const align = el.dataset.saigonAlign || 'left';
      const ghost = el.dataset.saigonGhost !== 'false';
      const ghostColor = el.dataset.saigonGhostColor || 'rgba(40, 40, 42, 0.08)';
      const filterId =
        el.dataset.saigonFilter !== undefined
          ? el.dataset.saigonFilter
          : 'ink-brush-filter';

      const svg = buildSaigonSVG(text, {
        strokeColor: color,
        strokeWidth: sw,
        tracking,
        align,
        ghost,
        ghostColor,
        filterId,
        ariaLabel: text,
      });

      el.textContent = '';
      el.appendChild(svg);
      el.dataset.saigonReady = '1';
    });
  }

  global.SaigonFont = {
    GLYPHS,
    buildSaigonSVG,
    hydrateSaigonElements,
  };
})(window);
