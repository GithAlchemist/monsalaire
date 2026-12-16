import type { ReactNode } from 'react';

/**
 * Small national flags for the live countries, drawn as SVG so they look the same on every system (emoji flags show
 * as two letters on Windows). All share a 3:2 box; the shapes follow each flag's official layout and colours.
 */

/** Points of a five-pointed star centred on (cx, cy), outer radius r, first point straight up. */
function star(cx: number, cy: number, r: number): string {
  const inner = r * 0.382;
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : inner;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    pts.push(`${(cx + rad * Math.cos(a)).toFixed(2)},${(cy + rad * Math.sin(a)).toFixed(2)}`);
  }
  return pts.join(' ');
}

const SHAPES: Record<string, ReactNode> = {
  TG: (
    <>
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x="0" y={i * 4} width="30" height="4" fill={i % 2 === 0 ? '#006a4e' : '#ffce00'} />
      ))}
      <rect x="0" y="0" width="12" height="12" fill="#d21034" />
      <polygon points={star(6, 6.3, 3.6)} fill="#fff" />
    </>
  ),
  BJ: (
    <>
      <rect x="0" y="0" width="30" height="10" fill="#fcd116" />
      <rect x="0" y="10" width="30" height="10" fill="#e8112d" />
      <rect x="0" y="0" width="12" height="20" fill="#008751" />
    </>
  ),
  GA: (
    <>
      <rect x="0" y="0" width="30" height="6.67" fill="#009e60" />
      <rect x="0" y="6.67" width="30" height="6.67" fill="#fcd116" />
      <rect x="0" y="13.33" width="30" height="6.67" fill="#3a75c4" />
    </>
  ),
  SN: (
    <>
      <rect x="0" y="0" width="10" height="20" fill="#00853f" />
      <rect x="10" y="0" width="10" height="20" fill="#fdef42" />
      <rect x="20" y="0" width="10" height="20" fill="#e31b23" />
      <polygon points={star(15, 10.3, 3.6)} fill="#00853f" />
    </>
  ),
  CI: (
    <>
      <rect x="0" y="0" width="10" height="20" fill="#f77f00" />
      <rect x="10" y="0" width="10" height="20" fill="#fff" />
      <rect x="20" y="0" width="10" height="20" fill="#009e60" />
    </>
  ),
};

export function Flag({ code }: { code: string }) {
  const shape = SHAPES[code];
  if (!shape) return null;
  return (
    <span className="flag" aria-hidden="true">
      <svg viewBox="0 0 30 20" preserveAspectRatio="none" focusable="false">
        {shape}
      </svg>
    </span>
  );
}
