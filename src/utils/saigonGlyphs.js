// Exact vector reconstruction of the SAIGON display typeface from the user's reference sheet.
// Designed on a 60 × 90 unit glyph cell with clean centerline stroke paths for true
// black sumi-e brush-pen stroke-dashoffset animation in React.

export const CELL_H = 90;

export const SAIGON_GLYPHS = {
  A: { w: 56, strokes: ['M 9 82 L 9 48 C 9 20, 26 9, 47 9 L 47 82', 'M 10 47 L 47 47'] },
  B: { w: 56, strokes: ['M 9 9 L 9 82 L 47 82', 'M 9 9 L 45 9 C 45 30, 32 42, 16 42', 'M 16 42 C 36 42, 47 56, 47 82'] },
  C: { w: 54, strokes: ['M 46 9 C 24 9, 9 24, 9 48 L 9 82 L 46 82'] },
  D: { w: 56, strokes: ['M 9 82 L 9 9 L 47 9 L 47 44 C 47 68, 33 82, 9 82'] },
  E: { w: 54, strokes: ['M 46 9 C 23 9, 9 24, 9 48 L 9 82 L 46 82', 'M 10 46 L 43 46'] },
  F: { w: 52, strokes: ['M 45 9 C 22 9, 9 24, 9 48 L 9 82', 'M 10 46 L 42 46'] },
  G: { w: 56, strokes: ['M 47 9 C 23 9, 9 24, 9 48 L 9 82 L 47 82 L 47 45 L 33 45'] },
  H: { w: 56, strokes: ['M 9 9 L 9 82', 'M 47 9 L 47 82', 'M 9 54 C 15 36, 36 33, 47 44'] },
  I: { w: 28, strokes: ['M 14 9 L 14 82'] },
  J: { w: 50, strokes: ['M 41 9 L 41 48 C 41 70, 26 82, 8 82'] },
  K: { w: 56, strokes: ['M 9 9 L 9 82', 'M 46 9 C 40 31, 27 44, 10 46', 'M 12 46 C 32 46, 46 59, 46 82'] },
  L: { w: 52, strokes: ['M 9 9 L 9 46 C 9 68, 23 82, 45 82'] },
  M: { w: 64, strokes: ['M 9 82 L 9 9 C 19 9, 27 16, 32 28 C 37 16, 45 9, 55 9 L 55 82'] },
  N: { w: 56, strokes: ['M 9 82 L 9 9 C 31 9, 47 22, 47 46 L 47 82'] },
  O: { w: 56, strokes: ['M 9 82 L 9 44 C 9 20, 24 9, 47 9 L 47 46 C 47 70, 32 82, 9 82'] },
  P: { w: 54, strokes: ['M 9 82 L 9 44 C 9 21, 24 9, 45 9 C 45 36, 30 49, 9 49'] },
  Q: { w: 58, strokes: ['M 9 82 L 9 44 C 9 20, 24 9, 47 9 L 47 46 C 47 70, 32 82, 9 82', 'M 29 63 C 38 72, 45 79, 52 84'] },
  R: { w: 56, strokes: ['M 9 82 L 9 44 C 9 21, 24 9, 46 9 C 46 32, 31 45, 10 45', 'M 16 45 C 36 45, 47 58, 47 82'] },
  S: { w: 56, strokes: ['M 47 9 C 24 9, 10 22, 10 43 L 47 43 C 47 68, 32 82, 9 82'] },
  T: { w: 56, strokes: ['M 8 9 L 48 9', 'M 28 9 L 28 82'] },
  U: { w: 56, strokes: ['M 9 9 L 9 50 C 9 72, 20 82, 28 82 C 36 82, 47 72, 47 50 L 47 9'] },
  V: { w: 56, strokes: ['M 9 9 L 9 46 C 9 68, 25 82, 47 82 L 47 9'] },
  W: { w: 64, strokes: ['M 9 9 L 9 82 C 20 82, 27 75, 32 62 C 37 75, 44 82, 55 82 L 55 9'] },
  X: { w: 56, strokes: ['M 9 9 C 9 36, 47 54, 47 82', 'M 47 9 C 47 36, 9 54, 9 82'] },
  Y: { w: 56, strokes: ['M 9 9 L 9 29 C 9 42, 21 48, 47 48', 'M 47 9 L 47 48 C 47 70, 31 82, 9 82'] },
  Z: { w: 56, strokes: ['M 9 9 L 47 9 C 24 9, 10 26, 10 56 L 10 82 L 47 82'] },
  '0': { w: 52, strokes: ['M 9 82 L 9 44 C 9 20, 22 9, 43 9 L 43 46 C 43 70, 30 82, 9 82'] },
  '1': { w: 36, strokes: ['M 12 22 C 18 17, 22 13, 24 9 L 24 82'] },
  '2': { w: 52, strokes: ['M 9 28 C 9 14, 22 9, 43 9 L 43 32 C 43 52, 24 62, 9 82 L 44 82'] },
  '3': { w: 52, strokes: ['M 9 9 L 43 9 L 43 44 L 18 44 M 43 44 C 43 68, 30 82, 9 82'] },
  '4': { w: 54, strokes: ['M 39 82 L 39 9 L 9 54 L 46 54'] },
  '5': { w: 52, strokes: ['M 44 9 L 10 9 L 10 44 L 31 44 C 40 44, 44 53, 44 64 C 44 76, 33 82, 9 82'] },
  '6': { w: 52, strokes: ['M 43 9 C 21 9, 9 24, 9 48 L 9 82 L 43 82 L 43 52 C 43 44, 34 42, 10 42'] },
  '7': { w: 52, strokes: ['M 9 9 L 44 9 C 44 36, 26 56, 20 82'] },
  '8': { w: 52, strokes: ['M 9 44 L 9 24 C 9 13, 20 9, 43 9 L 43 24 C 43 38, 32 44, 9 44', 'M 9 44 C 9 44, 43 48, 43 64 C 43 76, 32 82, 9 82 L 9 44'] },
  '9': { w: 52, strokes: ['M 43 44 L 10 44 L 10 9 L 43 9 L 43 48 C 43 70, 30 82, 9 82'] },
  '-': { w: 34, strokes: ['M 8 46 L 26 46'] },
  '.': { w: 22, strokes: ['M 11 74 L 11 82'] },
  ' ': { w: 28, strokes: [] },
};

const BUTT_CHARS = new Set(['S', 'C', 'J', 'L', 'Q', 'Y']);

export function layoutSaigon(text, tracking = 10, lineGap = 18) {
  const lines = String(text).toUpperCase().split('\n');
  const metrics = lines.map((line) => {
    let x = 0;
    const placed = [];
    for (const ch of line) {
      const g = SAIGON_GLYPHS[ch] || SAIGON_GLYPHS[' '];
      placed.push({ ch, g, x, linecap: BUTT_CHARS.has(ch) ? 'butt' : 'square' });
      x += g.w + tracking;
    }
    return { placed, totalW: Math.max(10, x - tracking) };
  });

  const maxW = Math.max(...metrics.map((l) => l.totalW)) + 18;
  const totalH = lines.length * CELL_H + (lines.length - 1) * lineGap + 14;

  const strokes = [];
  let key = 0;
  metrics.forEach((lineObj, li) => {
    const oy = 7 + li * (CELL_H + lineGap);
    lineObj.placed.forEach(({ ch, g, x, linecap }) => {
      g.strokes.forEach((d) => {
        strokes.push({
          key: key++,
          ch,
          d,
          tx: 9 + x,
          ty: oy,
          linecap,
        });
      });
    });
  });

  return { maxW, totalH, strokes };
}
