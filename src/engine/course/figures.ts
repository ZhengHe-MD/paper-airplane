import type { FlyingPose } from '@/engine/fold';
import type { FlightStats } from '@/engine/stats';
import {
  FLIGHT_PURPOSES,
  PLANES,
  getAllFlightStats,
  getFlyingPose,
  type FlightPurpose,
  type Plane,
} from '@/planes';

export interface CourseContext {
  S: Record<string, FlightStats>;
  planes: Plane[];
  purposes: FlightPurpose[];
  speed: (areaCm2: number, CL?: number) => number;
  pose: (id: string) => FlyingPose;
  arAvg: (purposeId: string) => number;
}

export const glideSpeedForArea = (areaCm2: number, CL = 0.6) =>
  Math.sqrt((2 * 0.0499) / (1.2 * (areaCm2 / 1e4) * CL));

let cachedCtx: CourseContext | null = null;
export function getCourseContext(): CourseContext {
  if (cachedCtx) return cachedCtx;
  const S = getAllFlightStats();
  cachedCtx = {
    S,
    planes: PLANES,
    purposes: FLIGHT_PURPOSES,
    speed: glideSpeedForArea,
    pose: (id: string) => getFlyingPose(id, 1),
    arAvg: (pu: string) => {
      const l = PLANES.filter((p) => p.purpose === pu && !p.ringWing);
      return l.reduce((s, p) => s + S[p.id]!.ar, 0) / l.length;
    },
  };
  return cachedCtx;
}

import { f1, ground, line, plane, svg, t } from './svg-helpers';

// ── SVG drawing helpers ────────────────────────────────
const arrow = (x1: number, y1: number, x2: number, y2: number, cls = 'lf-ink', w = 1.6, dash = '') => {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const h = 7;
  const p1 = [x2 - h * Math.cos(a - 0.4), y2 - h * Math.sin(a - 0.4)];
  const p2 = [x2 - h * Math.cos(a + 0.4), y2 - h * Math.sin(a + 0.4)];
  const fill = cls === 'lf-ink' ? 'lf-fill' : cls + 'f';
  return `<line class="${cls}" stroke-width="${w}" x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2 - 4 * Math.cos(a))}" y2="${f1(y2 - 4 * Math.sin(a))}"${dash ? ` stroke-dasharray="${dash}"` : ''}/><polygon class="${fill}" points="${f1(x2)},${f1(y2)} ${f1(p1[0]!)},${f1(p1[1]!)} ${f1(p2[0]!)},${f1(p2[1]!)}"/>`;
};
const cgMark = (x: number, y: number, r = 4.5) =>
  `<circle class="lf-paper" cx="${f1(x)}" cy="${f1(y)}" r="${r}" stroke-width="1.3"/><path class="lf-ink" d="M${f1(x - r)} ${f1(y)}h${2 * r}M${f1(x)} ${f1(y - r)}v${2 * r}" stroke-width="1.1"/>`;
const frontView = (x: number, y: number, roll = 0, span = 70, dih = 14) =>
  `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(roll)})"><path class="lf-paper" stroke-width="1.4" stroke-linejoin="round" d="M${-span} ${-dih} L0 0 L${span} ${-dih} L${span} ${-dih + 4} L0 4 L${-span} ${-dih + 4} Z"/><path class="lf-kraft" stroke-width="1.2" d="M-3 2 L0 28 L3 2 Z"/></g>`;

type BarRow = { head: string } | { label: string; value: number };
function hbars(
  rows: BarRow[],
  {
    max,
    fmt,
    unit = '',
    w = 360,
    lab = 92,
    label,
  }: { max: number; fmt: (v: number) => string; unit?: string; w?: number; lab?: number; label: string },
) {
  const bh = 11;
  const gap = 6;
  const headH = 18;
  let y = 6;
  let s = '';
  const x0 = lab + 8;
  const x1 = w - 46;
  const sx = (v: number) => x0 + ((x1 - x0) * v) / max;
  for (const r of rows) {
    if ('head' in r) {
      s += t(4, y + 12, r.head, 'lf-th', 'start');
      y += headH;
      continue;
    }
    s += `<g class="lf-row"><title>${r.label}：${fmt(r.value)}${unit}</title>`;
    s += t(x0 - 8, y + bh - 1.5, r.label, 'lf-ts', 'end') + line(x0, y - 3, x0, y + bh + 3, 'lf-axis', 1);
    s += `<rect class="lf-bar" x="${x0}" y="${y}" width="${f1(Math.max(1.5, sx(r.value) - x0))}" height="${bh}" rx="2"/>`;
    s += t(sx(r.value) + 5, y + bh - 1.5, fmt(r.value) + unit, 'lf-tm', 'start');
    s += `<rect x="0" y="${y - 3}" width="${w}" height="${bh + 6}" fill="transparent"/></g>`;
    y += bh + gap;
  }
  return svg(w, y + 4, label, s);
}

function project(f3: FlyingPose, view: 'top' | 'side'): [number, number][][] {
  return f3.map(({ v }) => v.map((p): [number, number] => (view === 'top' ? [p[2], -p[0]] : [p[0], -p[1]])));
}

function bounds2(polys: [number, number][][]) {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const poly of polys) {
    for (const [x, y] of poly) {
      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x);
      y0 = Math.min(y0, y);
      y1 = Math.max(y1, y);
    }
  }
  return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0 };
}

const polyPath = (polys: [number, number][][], T: (p: [number, number]) => [number, number]) =>
  polys
    .map((poly) => {
      let q = poly.map(T);
      let a = 0;
      for (let i = 0; i < q.length; i++) {
        const p = q[i]!;
        const r = q[(i + 1) % q.length]!;
        a += p[0] * r[1] - r[0] * p[1];
      }
      if (Math.abs(a) < 0.05) return '';
      if (a < 0) q = q.reverse();
      return 'M' + q.map((p) => `${f1(p[0])} ${f1(p[1])}`).join('L') + 'Z';
    })
    .join('');

const spiral = (cx: number, cy: number, r1: number, turns = 2.2, dir = 1) => {
  const n = 60;
  const pts: string[] = [];
  for (let i = 0; i <= n; i++) {
    const th = (i / n) * turns * 2 * Math.PI;
    const r = 1.5 + (r1 - 1.5) * (i / n);
    pts.push(`${f1(cx + r * Math.cos(dir * th))} ${f1(cy + r * Math.sin(dir * th))}`);
  }
  return 'M' + pts.join('L');
};

export const LESSON_COVERS: Record<string, (ctx: CourseContext) => string> = {
  '01': () =>
    svg(
      340,
      150,
      '升力向上、重力向下、阻力向后；推力只来自出手那一瞬间',
      plane(170, 78, 2.1, 0) +
        cgMark(160, 80) +
        arrow(172, 70, 172, 18, 'lf-blue', 2) +
        t(180, 24, '升力', 'lf-t', 'start') +
        arrow(160, 88, 160, 140, 'lf-ink', 2) +
        t(168, 138, '重力（纸的重量）', 'lf-t', 'start') +
        arrow(116, 78, 62, 78, 'lf-red', 2) +
        t(62, 70, '阻力', 'lf-t', 'start') +
        `<g opacity=".75">${arrow(250, 78, 300, 78, 'lf-ink', 1.6, '4 3')}</g>` +
        t(274, 70, '推力', 'lf-t') +
        t(274, 98, '只在出手时', 'lf-tm'),
    ),
  '02': () =>
    svg(
      340,
      150,
      '平板以小迎角前进时把气流向下偏转，得到向上的反作用力',
      `<g transform="rotate(-7 170 76)"><rect class="lf-kraft" x="100" y="73" width="140" height="5" stroke-width="1.2"/></g>` +
        [30, 50, 70, 92, 112]
          .map(
            (y, i) =>
              `<path class="lf-blue" stroke-width="1.2" fill="none" d="M330 ${y} C 260 ${y}, 200 ${y + (i < 2 ? 4 : 10)}, 30 ${y + (i < 2 ? 14 : 30)}"/>`,
          )
          .join('') +
        arrow(186, 66, 186, 22, 'lf-ink', 2) +
        t(194, 28, '升力', 'lf-t', 'start') +
        t(40, 142, '气流被向下推', 'lf-tm', 'start') +
        t(330, 16, '飞行方向 →', 'lf-t', 'end') +
        t(236, 16, '← 迎面气流', 'lf-tb', 'end'),
    ),
  '03': () =>
    svg(
      340,
      150,
      '纸飞机出手后把高度换成距离：滑翔比 5 比 1 时，从 2 米高度能飞出约 10 米',
      ground(128) +
        line(30, 128, 30, 60, 'lf-soft', 1, ' stroke-dasharray="3 3"') +
        line(30, 60, 318, 124, 'lf-blue', 1.8, ' stroke-dasharray="6 4"') +
        plane(58, 66, 0.8, 12) +
        t(36, 100, '高度 h', 'lf-t', 'start') +
        line(30, 140, 318, 140) +
        line(30, 135, 30, 145) +
        line(318, 135, 318, 145) +
        t(174, 138, '前进距离 ≈ h × 滑翔比', 'lf-t') +
        t(200, 84, '每降 1，前进 5', 'lf-tm'),
    ),
  '04': (ctx) => {
    const pick = [
      ['hammer', '锤头'],
      ['loop', '翻筋斗机'],
    ] as const;
    const shapes = pick.map(([id]) => project(ctx.pose(id), 'top'));
    const bs = shapes.map(bounds2);
    const k = Math.min(130 / Math.max(...bs.map((b) => b.h)), 150 / Math.max(...bs.map((b) => b.w)));
    let s = '';
    pick.forEach(([id, name], i) => {
      const b = bs[i]!;
      const cx = 90 + i * 170;
      const T = ([x, y]: [number, number]): [number, number] => [
        cx + (x - (b.x0 + b.x1) / 2) * k,
        12 + (y - b.y0) * k + (130 - b.h * k) / 2,
      ];
      s += `<path class="lf-sil" d="${polyPath(shapes[i]!, T)}"/>`;
      s += t(cx, 160, `${name} · ${ctx.S[id]!.area.toFixed(0)} cm²`, 'lf-t');
    });
    return svg(340, 170, '俯视、同一比例：锤头的机翼面积约 120 平方厘米，翻筋斗机约 294 平方厘米', s);
  },
  '05': () =>
    svg(
      340,
      160,
      '左：重心在升力点前面，机头被扰动抬起后会自己压回；右：重心在后面，机头越抬越高直到失速',
      `<g>${plane(88, 70, 1.6, -12)}` +
        cgMark(94, 68, 4) +
        arrow(76, 72, 76, 34, 'lf-blue', 1.8) +
        `<path class="lf-ink" d="M126 44 A44 44 0 0 1 132 86" stroke-width="1.4" fill="none"/><polygon class="lf-fill" points="132,90 127,82 136,83"/>` +
        t(88, 128, '重心 ⊕ 在前', 'lf-t') +
        t(88, 146, '抬头 → 自己压回来', 'lf-tm') +
        `</g>` +
        line(170, 20, 170, 150) +
        `<g>${plane(252, 70, 1.6, -12)}` +
        cgMark(232, 74, 4) +
        arrow(262, 66, 262, 28, 'lf-blue', 1.8) +
        `<path class="lf-red" d="M300 84 A44 44 0 0 0 290 40" stroke-width="1.4" fill="none"/><polygon class="lf-redf" points="288,36 296,42 287,45"/>` +
        t(252, 128, '重心 ⊕ 在后', 'lf-t') +
        t(252, 146, '抬头 → 越抬越高 → 失速', 'lf-tm') +
        `</g>`,
    ),
  '06': () =>
    svg(
      340,
      170,
      '机翼后缘向上翘，气流把尾部往下压，机头抬起。翘得太少会俯冲，太多会上下起伏直到失速',
      `<path class="lf-ink" stroke-width="2" fill="none" d="M150 40 L50 40 L38 32"/>` +
        `<path class="lf-blue" stroke-width="1.2" fill="none" d="M152 26 C92 26 62 28 30 18"/>` +
        arrow(44, 42, 44, 64, 'lf-red', 1.6) +
        t(52, 62, '尾部被压下', 'lf-tm', 'start') +
        `<path class="lf-ink" d="M128 58 A30 30 0 0 0 148 32" fill="none" stroke-width="1.2"/><polygon class="lf-fill" points="150,28 144,35 152,36"/>` +
        t(124, 72, '机头抬起', 'lf-tm') +
        t(150, 14, '机头 →', 'lf-tm', 'end') +
        ground(158, 170, 330) +
        `<path class="lf-red" stroke-width="1.5" fill="none" d="M180 36 Q240 50 262 150"/>` +
        t(262, 142, '太少：俯冲', 'lf-tm', 'start') +
        `<path class="lf-blue" stroke-width="1.8" fill="none" d="M180 36 Q250 60 326 104"/>` +
        t(328, 96, '正好', 'lf-tm', 'end') +
        `<path class="lf-ink" stroke-width="1.3" stroke-dasharray="4 3" fill="none" d="M180 36 Q205 10 220 30 Q235 58 252 44 Q268 26 282 52 Q296 78 312 70"/>` +
        t(254, 24, '太多：波浪 → 失速', 'lf-tm'),
    ),
  '07': () =>
    svg(
      340,
      150,
      '正视图：机翼呈浅 V 字；倾斜后，低的那只翼升力更大，把飞机扶正',
      frontView(90, 80) +
        t(90, 132, '正视：浅 V 字', 'lf-t') +
        frontView(250, 78, -16) +
        arrow(300, 72, 300, 36, 'lf-blue', 2) +
        t(306, 30, '低翼升力大', 'lf-tm', 'end') +
        arrow(200, 48, 200, 34, 'lf-blue', 1.2) +
        `<path class="lf-ink" d="M318 112 A70 70 0 0 1 280 128" fill="none" stroke-width="1.3"/><polygon class="lf-fill" points="276,130 283,124 285,132"/>` +
        t(250, 146, '倾斜后自己转回来', 'lf-tm'),
    ),
  '08': () =>
    svg(
      340,
      150,
      '风向标俯视：尾板面积大，被吹偏后风把它推回来',
      `<g transform="translate(90 72)">${line(-46, 0, 34, 0, 'lf-ink', 2)}<polygon class="lf-fill" points="46,0 32,-6 32,6"/><path class="lf-kraft" stroke-width="1.2" d="M-46 -16 L-26 0 L-46 16 L-58 16 L-40 0 L-58 -16 Z"/><circle class="lf-fill" cx="10" cy="0" r="3"/></g>` +
        t(90, 120, '对准来风', 'lf-t') +
        `<g transform="translate(250 72) rotate(-24)">${line(-46, 0, 34, 0, 'lf-ink', 2)}<polygon class="lf-fill" points="46,0 32,-6 32,6"/><path class="lf-kraft" stroke-width="1.2" d="M-46 -16 L-26 0 L-46 16 L-58 16 L-40 0 L-58 -16 Z"/><circle class="lf-fill" cx="10" cy="0" r="3"/></g>` +
        arrow(170, 100, 200, 100, 'lf-soft', 1.4) +
        arrow(170, 118, 200, 118, 'lf-soft', 1.4) +
        t(166, 138, '风', 'lf-tm', 'start') +
        `<path class="lf-red" d="M210 104 A40 40 0 0 0 212 70" fill="none" stroke-width="1.4"/><polygon class="lf-redf" points="213,64 216,73 207,72"/>` +
        t(260, 132, '吹偏后被推回来', 'lf-t'),
    ),
  '09': () =>
    svg(
      340,
      170,
      '飞机倾斜时，升力分成向上托住飞机的部分和把它拉向弯道内侧的部分',
      frontView(170, 96, -28, 84, 14) +
        arrow(170, 90, 128, 12, 'lf-blue', 2.2) +
        t(122, 14, '升力', 'lf-t', 'end') +
        arrow(170, 90, 170, 16, 'lf-blue', 1.3, '4 3') +
        t(178, 20, '向上：托住飞机', 'lf-tm', 'start') +
        arrow(170, 90, 128, 90, 'lf-red', 1.4, '4 3') +
        t(122, 94, '向侧面：拉进弯道', 'lf-tm', 'end') +
        arrow(176, 104, 176, 156, 'lf-ink', 1.6) +
        t(184, 152, '重力', 'lf-tm', 'start'),
    ),
  '10': () =>
    svg(
      340,
      150,
      '后视：翼尖处空气从下面的高压区绕到上面，卷成翼尖涡',
      `<path class="lf-paper" stroke-width="1.4" d="M60 70 L280 70 L280 74 L60 74 Z"/>` +
        t(170, 60, '低压', 'lf-tm') +
        t(170, 92, '高压', 'lf-tm') +
        `<path class="lf-red" fill="none" stroke-width="1.4" d="M284 80 C310 86 312 54 290 54 C274 54 276 72 290 72 C298 72 298 62 292 62"/>` +
        `<path class="lf-red" fill="none" stroke-width="1.4" d="M56 80 C30 86 28 54 50 54 C66 54 64 72 50 72 C42 72 42 62 48 62"/>` +
        arrow(118, 106, 118, 80, 'lf-blue', 1.4) +
        arrow(222, 106, 222, 80, 'lf-blue', 1.4) +
        t(170, 126, '后视：翼尖涡从下往上卷', 'lf-t'),
    ),
  '11': () =>
    svg(
      340,
      150,
      '纸筒侧视：略微抬头的圆环把气流向下偏转，得到升力；前缘厚带子让重心靠前',
      `<g transform="rotate(-6 170 76)"><rect class="lf-paper" x="100" y="46" width="140" height="60" stroke-width="1.3"/><rect class="lf-kraft" x="220" y="46" width="20" height="60" stroke-width="1.2"/>${line(100, 76, 240, 76, 'lf-soft', 1, ' stroke-dasharray="3 3"')}</g>` +
        cgMark(214, 74) +
        [30, 118]
          .map(
            (y) =>
              `<path class="lf-blue" fill="none" stroke-width="1.2" d="M330 ${y} C260 ${y} 150 ${y + 6} 20 ${y + 22}"/>`,
          )
          .join('') +
        arrow(160, 60, 160, 16, 'lf-ink', 1.8) +
        t(168, 22, '升力', 'lf-t', 'start') +
        t(250, 136, '前缘带子：配重', 'lf-tm') +
        t(330, 16, '飞行方向 →', 'lf-tm', 'end'),
    ),
};

export const LESSON_FIGURES: Record<string, (ctx: CourseContext) => string> = {
  'wing-cut': () => {
    const nose = [150, 75];
    const tipL = [48, 24];
    const notch = [60, 75];
    const tipR = [48, 126];
    const yCut = 46;
    const le = 150 - ((75 - yCut) / 51) * 102;
    const te = 48 + ((yCut - 24) / 51) * 12;
    let s =
      `<path class="lf-paper" stroke-width="1.3" stroke-linejoin="round" d="M${nose} L${tipL} L${notch} L${tipR} Z"/>` +
      line(60, 75, 150, 75, 'lf-ink', 1.2);
    s +=
      line(30, yCut, 170, yCut, 'lf-red', 1.4, ' stroke-dasharray="5 3"') +
      line(te, yCut, le, yCut, 'lf-blue', 4);
    s +=
      t(100, 150, '俯视：沿飞行方向切一刀', 'lf-t') +
      t(170, 40, '切这里', 'lf-tr', 'end') +
      t(170, 100, '机头 →', 'lf-tm', 'end');
    const cx = 270;
    const cy = 82;
    const half = 44;
    const a = (8 * Math.PI) / 180;
    const p1 = [cx - half * Math.cos(a), cy + half * Math.sin(a)];
    const p2 = [cx + half * Math.cos(a), cy - half * Math.sin(a)];
    s += `<line class="lf-ink" x1="${f1(p1[0]!)}" y1="${f1(p1[1]!)}" x2="${f1(p2[0]!)}" y2="${f1(p2[1]!)}" stroke-width="6" stroke-linecap="round"/><line x1="${f1(p1[0]!)}" y1="${f1(p1[1]!)}" x2="${f1(p2[0]!)}" y2="${f1(p2[1]!)}" stroke="#e2bf85" stroke-width="3.4" stroke-linecap="round"/>`;
    s += line(cx - 60, cy, cx + 64, cy, 'lf-soft', 1, ' stroke-dasharray="3 3"');
    s +=
      `<path class="lf-ink" fill="none" stroke-width="1.1" d="M${cx + 52} ${cy} A52 52 0 0 0 ${f1(cx + 52 * Math.cos(a))} ${f1(cy - 52 * Math.sin(a))}"/>` +
      t(cx + 60, cy - 4, '8°', 'lf-tm', 'start');
    s += arrow(350, 110, 300, 110, 'lf-blue', 1.6) + t(350, 126, '迎面气流', 'lf-tm', 'end');
    s += line(186, 16, 186, 156, 'lf-grid', 1);
    s += t(270, 150, '切面：一块迎角 8° 的薄平板', 'lf-t');
    return svg(
      360,
      160,
      '左：俯视纸飞机，沿飞行方向在机翼上切一刀；右：切口是一块前缘略微抬起、与迎面气流成 8 度的薄平板',
      s,
    );
  },

  'glide-aoa': () => {
    const P: [number, number] = [110, 60];
    const R = Math.PI / 180;
    const k = 2;
    const phC = 3.3 * k * R;
    const phP = 11.3 * k * R;
    const at = (ph: number, r: number): [number, number] => [
      P[0] + r * Math.cos(ph),
      P[1] + r * Math.sin(ph),
    ];
    const xEnd = 330;
    const yAt = (ph: number) => P[1] + (xEnd - P[0]) * Math.tan(ph);
    let s =
      line(20, P[1], xEnd, P[1], 'lf-soft', 1.1, ' stroke-dasharray="4 3"') +
      t(xEnd, P[1] - 6, '水平线', 'lf-tm', 'end');
    s += line(P[0] - 60, P[1] - 60 * Math.tan(phP), xEnd, yAt(phP), 'lf-blue', 1.4, ' stroke-dasharray="6 4"');
    s += line(P[0], P[1], xEnd, yAt(phC), 'lf-ink', 1, ' stroke-dasharray="2 3"');
    const [ax, ay] = at(phP, 235);
    const [bx, by] = at(phP, 185);
    s += arrow(ax, ay, bx, by, 'lf-blue', 2) + t(ax - 6, ay + 18, '迎面气流沿着路线吹来', 'lf-tm', 'end');
    s += t(xEnd, yAt(phC) + 14, '机翼方向', 'lf-tm', 'end');
    s += t(24, P[1] - 60 * Math.tan(phP) - 8, '飞行路线：下滑约 11°', 'lf-tm', 'start');
    const [h1x, h1y] = at(0, 170);
    const [h2x, h2y] = at(phC, 170);
    s +=
      `<path class="lf-ink" fill="none" stroke-width="1.2" d="M${f1(h1x)} ${f1(h1y)} A170 170 0 0 1 ${f1(h2x)} ${f1(h2y)}"/>` +
      t(h1x - 8, h1y - 8, '机头比水平低约 3°', 'lf-t', 'end');
    const [c1x, c1y] = at(phC, 120);
    const [c2x, c2y] = at(phP, 120);
    s +=
      `<path class="lf-blue" fill="none" stroke-width="1.4" d="M${f1(c1x)} ${f1(c1y)} A120 120 0 0 1 ${f1(c2x)} ${f1(c2y)}"/>` +
      t(c1x + 6, c1y + 24, '迎角 8°', 'lf-tb', 'start');
    s += plane(P[0], P[1], 1.5, 3.3 * k);
    return svg(
      360,
      184,
      '滑翔中的纸飞机：路线向下约 11 度，迎面气流沿路线从斜下方吹来；机翼比气流高 8 度，所以机头比水平线低约 3 度',
      s,
    );
  },

  'delta-vortex': () => {
    const nose = [160, 70];
    const tipL = [36, 16];
    const tipR = [36, 124];
    let s =
      `<path class="lf-paper" stroke-width="1.3" stroke-linejoin="round" d="M${nose} L${tipL} L${tipR} Z"/>` +
      line(36, 70, 160, 70, 'lf-ink', 1);
    for (const sg of [-1, 1]) {
      const loops: string[] = [];
      for (let i = 0; i < 7; i++) {
        const k = i / 6;
        const x = 146 - k * 100;
        const y = 70 + sg * (4 + k * 30);
        const r = 3 + k * 8;
        loops.push(
          `<ellipse class="lf-red" cx="${f1(x)}" cy="${f1(y)}" rx="${f1(r * 0.55)}" ry="${f1(r)}" stroke-width="1.1"/>`,
        );
      }
      s += loops.join('');
    }
    s += t(98, 148, '俯视：一对前缘涡顺着前缘趴在机翼上', 'lf-t') + t(170, 74, '机头 →', 'lf-tm', 'start');
    s += line(196, 12, 196, 156, 'lf-grid', 1);
    const cy = 96;
    s += `<path class="lf-ink" stroke-width="3" fill="none" stroke-linecap="round" d="M214 ${cy} L278 ${cy + 6} L342 ${cy}"/>`;
    s += `<path class="lf-red" fill="none" stroke-width="1.3" d="${spiral(236, cy - 14, 13, 2.2, 1)}"/><path class="lf-red" fill="none" stroke-width="1.3" d="${spiral(320, cy - 14, 13, 2.2, -1)}"/>`;
    s += arrow(236, cy - 30, 236, cy - 54, 'lf-blue', 1.6) + arrow(320, cy - 30, 320, cy - 54, 'lf-blue', 1.6);
    s +=
      t(278, 30, '涡心气压低 → 多一份吸力', 'lf-tb') +
      t(278, 130, '后视：横切一刀', 'lf-tm') +
      t(278, 148, '（翻过前缘的气流卷成涡）', 'lf-tm');
    return svg(
      360,
      160,
      '左：俯视三角翼，两股前缘涡沿着前缘趴在上表面，越往后越粗；右：从后面看一个横切面，两股涡坐在机翼上方，涡心低压提供额外吸力',
      s,
    );
  },

  'glide-ratios': () =>
    hbars(
      [
        { label: '纸飞机', value: 5 },
        { label: '滑翔伞', value: 10 },
        { label: '大型客机', value: 17 },
        { label: '信天翁', value: 20 },
        { label: '高性能滑翔机', value: 50 },
      ],
      { max: 55, fmt: (v) => '约 ' + v, unit: ' : 1', label: '几种飞行器的大致滑翔比' },
    ),

  'wing-loading-bars': (ctx) => {
    const winged = ctx.planes
      .filter((p) => !p.ringWing)
      .map((p) => ({ label: p.name, value: 0.0499 / (ctx.S[p.id]!.area / 1e4) }))
      .sort((a, b) => b.value - a.value);
    const sample =
      winged.length <= 24
        ? winged
        : Array.from({ length: 20 }, (_, i) =>
            winged[Math.round((i * (winged.length - 1)) / 19)]!,
          );
    const maxVal = Math.max(4.6, Math.ceil((sample[0]!.value + 0.4) * 2) / 2);
    return hbars(sample, {
      max: maxVal,
      fmt: (v) => v.toFixed(1),
      unit: ' N/m²',
      lab: 104,
      label: '馆藏中代表性有翼飞机的翼载荷分布',
    });
  },

  'mass-dist': (ctx) => {
    const ids = [
      ['dart', '经典飞镖'],
      ['nakamura', '中村锁'],
      ['blackburn', 'Blackburn 滑翔机'],
    ] as const;
    const maxLen = Math.max(...ids.map(([id]) => ctx.S[id]!.length));
    const maxV = Math.max(...ids.flatMap(([id]) => ctx.S[id]!.dist));
    const x0 = 20;
    const x1 = 344;
    const Hh = 50;
    const sx = (cm: number) => x0 + ((x1 - x0) * cm) / maxLen;
    let s = '';
    let y = 16;
    for (const [id, name] of ids) {
      const st = ctx.S[id]!;
      s += t(x0, y, name, 'lf-t', 'start');
      const base = y + 8 + Hh;
      st.dist.forEach((v, i) => {
        const h = (v / maxV) * Hh;
        const bx = sx(i * 0.5);
        s += `<rect class="lf-bar" x="${f1(bx + 0.5)}" y="${f1(base - h)}" width="${f1(Math.max(0.6, sx(0.5) - x0 - 1))}" height="${f1(h)}"><title>${name} 距机头 ${(i * 0.5).toFixed(1)}–${(i * 0.5 + 0.5).toFixed(1)} cm：${v.toFixed(1)} cm² 纸</title></rect>`;
      });
      s += line(x0, base, sx(st.length), base, 'lf-axis');
      const cx = sx((st.cg / 100) * st.length);
      s +=
        line(cx, y + 2, cx, base + 4, 'lf-red', 1.4, ' stroke-dasharray="3 2"') +
        t(cx + 4, y + 11, `重心 ${st.cg.toFixed(0)}%`, 'lf-tr', 'start');
      y = base + 24;
    }
    s +=
      t(x0, y - 8, '← 机头', 'lf-tm', 'start') +
      t(x1, y - 8, `机尾（同一比例，最长 ${maxLen.toFixed(0)} cm）→`, 'lf-tm', 'end');
    return svg(360, y, '三架飞机沿机身长度的纸张分布与重心位置', s);
  },

  'cg-vs-lc': (ctx) => {
    const allWinged = ctx.planes.filter((p) => !p.ringWing);
    const rows =
      allWinged.length <= 24
        ? allWinged
        : (() => {
            const sorted = allWinged
              .slice()
              .sort((a, b) => ctx.S[a.id]!.cg - ctx.S[b.id]!.cg);
            return Array.from({ length: 20 }, (_, i) =>
              sorted[Math.round((i * (sorted.length - 1)) / 19)]!,
            );
          })();
    const x0 = 104;
    const x1 = 340;
    const rh = 15;
    const top = 26;
    const sx = (pc: number) => x0 + ((x1 - x0) * pc) / 100;
    let s =
      cgMark(x0 + 4, 10, 4) +
      t(x0 + 13, 14, '重心', 'lf-tm', 'start') +
      `<circle class="lf-lc" cx="${x0 + 58}" cy="10" r="4" stroke-width="1.6"/>` +
      t(x0 + 67, 14, '升力中心（俯视面积形心）', 'lf-tm', 'start');
    rows.forEach((p, i) => {
      const y = top + i * rh;
      const st = ctx.S[p.id]!;
      s += `<g><title>${p.name}：重心 ${st.cg}%，升力中心 ${st.lc}%</title>`;
      s += t(x0 - 8, y + 4, p.name, 'lf-ts', 'end') + line(x0, y, x1, y, 'lf-grid');
      s += line(sx(st.cg), y, sx(st.lc), y, 'lf-ink', 1.4);
      s += `<circle class="lf-lc" cx="${f1(sx(st.lc))}" cy="${y}" r="4" stroke-width="1.6"/>`;
      s += `<circle class="lf-fill" cx="${f1(sx(st.cg))}" cy="${y}" r="4"/></g>`;
    });
    const yb = top + rows.length * rh;
    for (const pc of [0, 25, 50, 75, 100]) {
      s += line(sx(pc), yb - 6, sx(pc), yb - 2, 'lf-axis') + t(sx(pc), yb + 9, pc + '%', 'lf-tm');
    }
    s += t(x0, yb + 22, '← 机头', 'lf-tm', 'start') + t(x1, yb + 22, '机尾 →', 'lf-tm', 'end');
    return svg(360, yb + 28, '馆藏中每架有翼飞机的重心都在升力中心前面', s);
  },

  'side-profiles': (ctx) => {
    const pick = [
      ['harrier', '鹞式：深机腹'],
      ['noshiika', '鱿鱼干飞机：浅机腹 + 小翼'],
    ] as const;
    const shapes = pick.map(([id]) => project(ctx.pose(id), 'side'));
    const bs = shapes.map(bounds2);
    const k = Math.min(300 / Math.max(...bs.map((b) => b.w)), 58 / Math.max(...bs.map((b) => b.h)));
    let defs = '';
    let s = '';
    let y = 8;
    pick.forEach(([id, name], i) => {
      const b = bs[i]!;
      const st = ctx.S[id]!;
      const T = ([x, yy]: [number, number]): [number, number] => [
        30 + (x - b.x0) * k,
        y + 16 + (yy - b.y0) * k,
      ];
      const d = polyPath(shapes[i]!, T);
      const cgX = 30 + (b.w - (st.cg / 100) * b.w) * k;
      defs += `<clipPath id="cg-behind-${i}"><rect x="0" y="${f1(y)}" width="${f1(cgX)}" height="${f1(b.h * k + 30)}"/></clipPath>`;
      s += t(30, y + 10, name, 'lf-t', 'start');
      s += `<path class="lf-sil" d="${d}"/><path class="lf-silb" clip-path="url(#cg-behind-${i})" d="${d}"/>`;
      s +=
        line(cgX, y + 12, cgX, y + 22 + b.h * k, 'lf-red', 1.3, ' stroke-dasharray="3 2"') +
        t(cgX + 4, y + 26 + b.h * k, '重心', 'lf-tr', 'start');
      y += b.h * k + 42;
    });
    s = `<defs>${defs}</defs>` + s;
    s += t(30, y - 6, '← 机尾', 'lf-tm', 'start') + t(330, y - 6, '机头 →', 'lf-tm', 'end');
    return svg(360, y, '两架飞机的侧视轮廓，蓝色为重心后面的竖直面积', s);
  },

  'ailerons-paths': () =>
    svg(
      360,
      170,
      '左：一侧襟翼向上、一侧向下让飞机滚转；右：俯视，回旋飞机绕圈飞回，尾旋沿螺旋前进',
      `<g transform="translate(90 60)"><path class="lf-paper" stroke-width="1.3" d="M-70 0 L70 0 L70 4 L-70 4 Z"/><path class="lf-kraft" stroke-width="1.2" d="M-70 0 L-46 0 L-50 -12 L-70 -12 Z"/><path class="lf-kraft" stroke-width="1.2" d="M46 4 L70 4 L70 16 L50 16 Z"/><path class="lf-kraft" stroke-width="1.1" d="M-3 4 L0 26 L3 4 Z"/></g>` +
        t(40, 36, '襟翼向上', 'lf-tm') +
        t(142, 94, '襟翼向下', 'lf-tm') +
        `<path class="lf-ink" d="M44 110 A58 30 0 0 0 136 110" fill="none" stroke-width="1.4"/><polygon class="lf-fill" points="140,106 138,116 131,110"/>` +
        t(90, 138, '后视：绕机身滚转', 'lf-t') +
        line(196, 12, 196, 160) +
        `<path class="lf-blue" stroke-width="1.8" fill="none" d="M230 150 Q340 150 334 88 Q326 30 272 42 Q232 52 236 96"/><polygon class="lf-bluef" points="236,104 231,94 242,94"/>` +
        t(300, 164, '回旋：绕一圈', 'lf-tm') +
        `<path class="lf-red" stroke-width="1.3" fill="none" d="M214 30 C230 14 244 46 258 26 C272 8 284 42 298 22 C312 4 322 34 336 18"/>` +
        t(274, 12, '尾旋：螺旋', 'lf-tm'),
    ),

  'ar-diagram': () => {
    const wing = (x: number, y: number, span: number, chord: number, label: string, ar: string) => {
      let s = `<rect class="lf-paper" x="${x}" y="${y}" width="${span}" height="${chord}" stroke-width="1.3"/>`;
      s +=
        line(x, y - 12, x + span, y - 12, 'lf-ink', 1) +
        line(x, y - 16, x, y - 8, 'lf-ink', 1) +
        line(x + span, y - 16, x + span, y - 8, 'lf-ink', 1);
      s += t(x + span / 2, y - 17, `翼展 ${span / 10} cm`, 'lf-ts');
      s +=
        line(x + span + 10, y, x + span + 10, y + chord, 'lf-blue', 1) +
        line(x + span + 6, y, x + span + 14, y, 'lf-blue', 1) +
        line(x + span + 6, y + chord, x + span + 14, y + chord, 'lf-blue', 1);
      s +=
        t(x + span + 16, y + chord / 2 - 2, '翼弦', 'lf-tb', 'start') +
        t(x + span + 16, y + chord / 2 + 12, `${chord / 10} cm`, 'lf-tb', 'start');
      s +=
        t(x + span / 2, y + chord + 20, label, 'lf-t') +
        t(x + span / 2, y + chord + 36, `展弦比 = ${span / 10} ÷ ${chord / 10} = ${ar}`, 'lf-tm');
      return s;
    };
    let s = wing(30, 44, 150, 25, '细长：像滑翔机', '6');
    s += wing(246, 44, 60, 40, '短粗：像纸飞机', '1.5');
    s += arrow(12, 84, 12, 48, 'lf-ink', 1.4) + t(12, 98, '飞行', 'lf-tm') + t(12, 110, '方向', 'lf-tm');
    s += t(180, 158, '俯视：前缘在上，后缘在下', 'lf-tm');
    return svg(
      360,
      168,
      '两只长方形机翼的俯视图：细长的翼展 15 厘米、翼弦 2.5 厘米，展弦比 6；短粗的翼展 6 厘米、翼弦 4 厘米，展弦比 1.5',
      s,
    );
  },

  'ar-bars': (ctx) => {
    const groups = ctx.purposes.map((pu) => ({
      pu,
      list: ctx.planes.filter((p) => p.purpose === pu.id && !p.ringWing),
    }));
    const rows: BarRow[] = [];
    let peak = 2.5;
    for (const g of groups) {
      const avg = g.list.reduce((s, p) => s + ctx.S[p.id]!.ar, 0) / g.list.length;
      rows.push({ head: `${g.pu.name}（${g.list.length} 架 · 平均 ${avg.toFixed(2)}）` });
      const sorted = g.list.slice().sort((a, b) => ctx.S[b.id]!.ar - ctx.S[a.id]!.ar);
      const shown =
        sorted.length <= 6
          ? sorted
          : Array.from({ length: 5 }, (_, i) => sorted[Math.round((i * (sorted.length - 1)) / 4)]!);
      for (const p of shown) {
        const val = ctx.S[p.id]!.ar;
        if (val > peak) peak = val;
        rows.push({ label: p.name, value: val });
      }
    }
    return hbars(rows, {
      max: Math.ceil((peak + 0.2) * 2) / 2,
      fmt: (v) => v.toFixed(2),
      lab: 104,
      label: '馆藏中各用途代表机型的展弦比',
    });
  },

  'ring-front': () =>
    svg(
      360,
      150,
      '正视：上下半圈像机翼，左右两侧像垂直尾翼；旋转带来陀螺效应',
      `<circle class="lf-paper" cx="110" cy="76" r="50" stroke-width="1.4"/><circle class="lf-kraft" cx="110" cy="76" r="44" fill="none" stroke-width="6" opacity=".9"/>` +
        `<path class="lf-blue" fill="none" stroke-width="4" d="M74 42 A50 50 0 0 1 146 42"/><path class="lf-blue" fill="none" stroke-width="4" d="M74 110 A50 50 0 0 0 146 110"/>` +
        `<path class="lf-red" fill="none" stroke-width="4" d="M62 58 A50 50 0 0 0 62 94"/><path class="lf-red" fill="none" stroke-width="4" d="M158 58 A50 50 0 0 1 158 94"/>` +
        t(110, 18, '上下：机翼', 'lf-t') +
        t(110, 146, '正视（迎面看）', 'lf-tm') +
        t(176, 80, '左右：尾翼', 'lf-t', 'start') +
        `<path class="lf-ink" fill="none" stroke-width="1.5" d="M262 40 A40 40 0 1 1 238 60"/><polygon class="lf-fill" points="236,52 244,62 232,64"/>` +
        t(276, 136, '旋转 → 陀螺效应', 'lf-t'),
    ),
};

export function renderLessonCover(id: string): string {
  const fn = LESSON_COVERS[id];
  if (!fn) throw new Error(`Unknown Lesson cover: ${id}`);
  return fn(getCourseContext());
}

export function renderLessonFigure(name: string): string {
  const fn = LESSON_FIGURES[name];
  if (!fn) throw new Error(`Unknown Lesson figure: ${name}`);
  return fn(getCourseContext());
}

/** Dynamic text snippets derived from live Flight Stats so MDX prose stays synced with the Plane catalog. */
export function renderLessonStatText(name: string): string {
  const ctx = getCourseContext();
  if (name === 'loading-compare') {
    return `折法决定了这 5 克纸摊在多大的翅膀上。本页用折叠模拟器量了馆藏里每架飞机的俯视面积。锤头把大半张纸叠进了机头，只剩约 ${ctx.S.hammer!.area.toFixed(0)} cm²。翻筋斗机横放纸张，机翼宽平，有 ${ctx.S.loop!.area.toFixed(0)} cm²，翼载荷不到锤头的一半。前者要每秒约 ${ctx.speed(ctx.S.hammer!.area).toFixed(1)} 米才托得住自己，后者约 ${ctx.speed(ctx.S.loop!.area).toFixed(1)} 米就够。所以锤头适合全力一扔，翻筋斗机用中等力气就能在空中画圈。`;
  }
  if (name === 'dart-area') {
    return `值得注意的是，经典飞镖的机翼面积并不小，约 ${ctx.S.dart!.area.toFixed(0)} cm²。它滑不远另有原因，第 10 课会讲到。`;
  }
  if (name === 'cg-gap-summary') {
    const winged = ctx.planes.filter((p) => !p.ringWing);
    const gaps = winged.map((p) => ctx.S[p.id]!.lc - ctx.S[p.id]!.cg);
    return `馆藏里 ${winged.length} 架有翼飞机无一例外，重心都在升力中心前面，领先 ${Math.min(...gaps).toFixed(0)}% 到 ${Math.max(...gaps).toFixed(0)}% 的机身长度。配重也不是越多越好。重心太靠前，飞机低头太狠，就得把后缘翘很多才能抬头，阻力一大，就滑不远了。`;
  }
  if (name === 'ar-summary') {
    return `纸飞机的展弦比都很低，上图里能看出规律。长滞空的几架平均 ${ctx.arAvg('glide').toFixed(2)}，远距离的平均只有 ${ctx.arAvg('distance').toFixed(2)}。经典飞镖又长又窄，展弦比只有 ${ctx.S.dart!.ar.toFixed(2)}，属于馆藏里最细长的一档。它的机翼面积并不小，却顺着飞行方向铺得太长，一慢下来诱导阻力就很大，滑不远。`;
  }
  if (name === 'helmbold-summary') {
    const winged = ctx.planes.filter((p) => !p.ringWing).map((p) => ctx.S[p.id]!.ar);
    const k = (A: number) => Math.round((A / (2 + Math.sqrt(A * A + 4))) * 100);
    return `这也回答了第 2 课留下的问题，同样的迎角，整架纸飞机的升力比切面模型小多少。按有限翼展机翼的经典估算（Helmbold 公式），馆藏里这些机翼只能拿到切面模型的 ${k(Math.min(...winged))}% 到 ${k(Math.max(...winged))}%，展弦比越低，漏掉的越多。所以纸飞机要用比切面大得多的迎角，才托得住自己。`;
  }
  throw new Error(`Unknown Lesson stat text: ${name}`);
}
