export const f1 = (n: number) => (Math.round(n * 10) / 10).toString();

export const svg = (w: number, h: number, label: string, body: string) =>
  `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">${body}</svg>`;

export const t = (x: number, y: number, s: string, cls = 'lf-t', anchor = 'middle') =>
  `<text class="${cls}" x="${f1(x)}" y="${f1(y)}" text-anchor="${anchor}">${s}</text>`;

export const line = (
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  cls = 'lf-soft',
  w = 1,
  extra = '',
) =>
  `<line class="${cls}" x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke-width="${w}"${extra}/>`;

export const ground = (y: number, x1 = 10, x2 = 350) => line(x1, y, x2, y, 'lf-soft', 1.2);

export const plane = (x: number, y: number, s = 1, rot = 0, cls = 'lf-paper') =>
  `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(rot)}) scale(${s})"><path class="${cls}" stroke-width="${f1(1.2 / s)}" stroke-linejoin="round" d="M26 0 L-24 -9 L-20 0 L-24 5 Z"/><path class="lf-kraft" stroke-width="${f1(1 / s)}" d="M26 0 L-22 -2 L-24 5 Z"/></g>`;
