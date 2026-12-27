import { FoldKit } from './kit';
import { H } from './model';
import type { FoldDefinition, ParametricFamily, StepDefinition } from './types';

const cm = (mm: number) => `${(mm / 10).toFixed(1)} cm`;

export interface DartFamilyParams {
  fam?: 'A';
  d: number;
  second: 'none' | 'corners' | 'edges';
  lock: boolean;
  kn: number;
  yn?: number;
  kt: number;
  t: number;
  kd: number;
  di: number;
}

export interface RolledSparFamilyParams {
  fam?: 'B';
  land: 0 | 1;
  corners: 'none' | 'top';
  cx: number;
  r0: number;
  gap: number;
  n: number;
  kd: number;
  t: number;
  kdp: number;
  di: number;
}

export function buildDartFamily(p: DartFamilyParams): FoldDefinition {
  const W = 210;
  const Hh = 297;
  const oc = H.oc;
  const steps: StepDefinition[] = [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
  ];
  if (p.d > 0) {
    steps.push({
      text: `把尖角向下折，折线离顶边 ${cm(p.d)}。`,
      do: (m) => m.fold({ a: [0, p.d], b: [W, p.d], move: m.pt(105, 0) }),
    });
    if (p.second === 'corners') {
      steps.push({
        text: '新的两角再折向中线。',
        do: (m) => {
          m.fold({ a: [105, p.d], b: [0, p.d + 105], move: [0, p.d + 3] });
          m.fold({ a: [105, p.d], b: [W, p.d + 105], move: [W, p.d + 3] });
        },
      });
      if (p.lock) {
        steps.push({
          text: '把露出来的小尖角向上折，压住两片翼片。这是锁扣。',
          zoom: 2.4,
          do: (m) =>
            m.fold({
              a: [60, p.d + 105],
              b: [150, p.d + 105],
              move: m.pt(105, 0),
              only: (f) => oc(f)[1] < p.d,
            }),
        });
      }
    } else if (p.second === 'edges') {
      steps.push({
        text: '新的两条斜边再折向中线。',
        do: (m) => FoldKit.edgesToCentre(m, [105, p.d], [0, p.d + 105], [W, p.d + 105]),
      });
    }
  } else if (p.second === 'edges') {
    steps.push({
      text: '两条斜边再次折向中线。',
      do: (m) => FoldKit.edgesToCentre(m, [105, 0], [0, 105], [W, 105]),
    });
  }
  const yn = p.yn ?? p.d;
  steps.push({ text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) });
  steps.push({
    text:
      p.kn === 0 && yn === 0
        ? `转成侧视。折下机翼：折线从机头尖出发，到机尾处离机腹 ${cm(p.kt)}；背面同样。`
        : `转成侧视。折下机翼：折线在机头处离机腹 ${cm(p.kn)}、在机尾处离机腹 ${cm(p.kt)}；背面同样。`,
    view: [['rotate', 90]],
    badges: ['背面同样'],
    do: (m) => FoldKit.wings(m, m.pt(105 + p.kn, yn), m.pt(105 + p.kt, Hh)),
  });
  if (p.t > 0) {
    steps.push({
      text: `沿原纸侧边 ${cm(p.t)} 宽折出翼尖小翼，和机身一样竖起来。`,
      do: (m) => FoldKit.winglets(m, m.pt(W - p.t, Hh), m.pt(W - p.t, 200), m.pt(W - 1, Hh - 10)),
    });
  }
  return {
    W,
    H: Hh,
    steps,
    pose: FoldKit.flyPose({ keel: p.kd, dihedral: p.di, extra: p.t > 0 ? FoldKit.tips(90) : [] }),
    params: { ...p, fam: 'A' },
  };
}

export function rollYs(p: Pick<RolledSparFamilyParams, 'r0' | 'gap' | 'n'>): number[] {
  const ys = [p.r0];
  let w = p.r0;
  for (let i = 1; i < p.n; i++) {
    w += p.gap;
    ys.push(ys[i - 1]! + w);
  }
  return ys;
}

export function buildRolledSparFamily(p: RolledSparFamilyParams): FoldDefinition {
  const W = p.land ? 297 : 210;
  const Hh = p.land ? 210 : 297;
  const ys = rollYs(p);
  const steps: StepDefinition[] = [
    {
      text: p.land ? '横放。左右对折压出中线后展开。' : '纵向对折压出中线后展开。',
      do: (m) => m.crease({ a: [W / 2, 0], b: [W / 2, Hh], move: [W, Hh / 2] }),
    },
  ];
  if (p.corners === 'top') {
    steps.push({
      text: `两个上角折向中线：折痕从同侧下角出发，到顶边离中线 ${cm(W / 2 - p.cx)} 处。`,
      do: (m) => {
        m.fold({ a: [p.cx, 0], b: [0, Hh], move: [0, 0] });
        m.fold({ a: [W - p.cx, 0], b: [W, Hh], move: [W, 0] });
      },
    });
  }
  steps.push({
    text: `把上边向下折 ${cm(ys[0]!)}。`,
    do: (m) => m.fold({ a: [0, ys[0]!], b: [W, ys[0]!], move: [W / 2, 4] }),
  });
  if (p.n > 1) {
    steps.push({
      text: `连同折好的部分继续向下卷折 ${p.n - 1} 次，每次比上一次宽 ${p.gap.toFixed(1)} mm，卷边压得实一点。`,
      note: `折痕距原顶边：${ys
        .slice(1)
        .map((y) => (y / 10).toFixed(1))
        .join('、')} cm。`,
      do: (m) =>
        ys.slice(1).forEach((y, i) =>
          m.fold({ a: [0, y], b: [W, y], move: [W / 2, y - 4], arrow: i === 0 }),
        ),
    });
  }
  steps.push({ text: '沿中线对折（谷折），卷边包在里面。', do: (m) => FoldKit.halve(m, 'valley') });
  steps.push({
    text: `转成侧视。平行于机腹、离机腹 ${cm(p.kd)} 折下机翼；背面同样。`,
    view: [['rotate', 90]],
    badges: ['背面同样'],
    do: (m) => {
      const [a, b] = FoldKit.keelLine(m, p.kd);
      FoldKit.wings(m, a, b);
    },
  });
  if (p.t > 0) {
    steps.push({
      text: `沿原纸侧边 ${cm(p.t)} 宽折出翼尖小翼，和机身一样竖起来。`,
      do: (m) =>
        FoldKit.winglets(
          m,
          m.pt(W - p.t, Hh),
          m.pt(W - p.t, ys[ys.length - 1]! + 8),
          m.pt(W - 1, Hh - 10),
        ),
    });
  }
  return {
    W,
    H: Hh,
    steps,
    pose: FoldKit.flyPose({ keel: p.kdp, dihedral: p.di, extra: p.t > 0 ? FoldKit.tips(90) : [] }),
    params: { ...p, fam: 'B' },
  };
}

export const DART_FAMILY: ParametricFamily<DartFamilyParams> = {
  id: 'dart-family',
  name: '飞镖系',
  en: 'Dart Family',
  defaults: {
    fam: 'A',
    d: 126,
    second: 'corners',
    lock: true,
    kn: 12,
    yn: 126,
    kt: 24,
    t: 0,
    kd: 16,
    di: 8,
  },
  params: [
    { kind: 'number', key: 'd', label: '折尖深度', unit: 'mm', min: 0, max: 140, step: 5, defaultValue: 126 },
    {
      kind: 'select',
      key: 'second',
      label: '二次折叠',
      options: [
        { value: 'none', label: '无' },
        { value: 'corners', label: '角折' },
        { value: 'edges', label: '斜边折' },
      ],
      defaultValue: 'corners',
    },
    { kind: 'boolean', key: 'lock', label: '中村锁扣', defaultValue: true },
    { kind: 'number', key: 'kn', label: '机头龙骨高', unit: 'mm', min: 0, max: 35, step: 1, defaultValue: 12 },
    { kind: 'number', key: 'kt', label: '机尾龙骨高', unit: 'mm', min: 10, max: 50, step: 1, defaultValue: 24 },
    { kind: 'number', key: 't', label: '翼尖小翼宽', unit: 'mm', min: 0, max: 30, step: 2, defaultValue: 0 },
    { kind: 'number', key: 'kd', label: '机身张角', unit: '°', min: 6, max: 30, step: 1, defaultValue: 16 },
    { kind: 'number', key: 'di', label: '上反角', unit: '°', min: -5, max: 25, step: 1, defaultValue: 8 },
  ],
  build: buildDartFamily,
};

export const ROLLED_SPAR_FAMILY: ParametricFamily<RolledSparFamilyParams> = {
  id: 'rolled-spar-family',
  name: '卷边系',
  en: 'Rolled-Spar Family',
  defaults: {
    fam: 'B',
    land: 0,
    corners: 'none',
    cx: 76,
    r0: 20,
    gap: 2,
    n: 8,
    kd: 25,
    t: 0,
    kdp: 9,
    di: 12,
  },
  params: [
    {
      kind: 'select',
      key: 'land',
      label: '纸张方向',
      options: [
        { value: 0, label: '竖放 A4' },
        { value: 1, label: '横放 A4' },
      ],
      defaultValue: 0,
    },
    {
      kind: 'select',
      key: 'corners',
      label: '顶角处理',
      options: [
        { value: 'none', label: '直接卷边' },
        { value: 'top', label: '先折顶角' },
      ],
      defaultValue: 'none',
    },
    { kind: 'number', key: 'cx', label: '角折顶边距', unit: 'mm', min: 45, max: 102, step: 1, defaultValue: 76 },
    { kind: 'number', key: 'r0', label: '首折宽度', unit: 'mm', min: 10, max: 28, step: 0.5, defaultValue: 20 },
    { kind: 'number', key: 'gap', label: '递增宽度', unit: 'mm', min: 0.5, max: 3.5, step: 0.1, defaultValue: 2 },
    { kind: 'number', key: 'n', label: '卷折次数', unit: '次', min: 3, max: 9, step: 1, defaultValue: 8 },
    { kind: 'number', key: 'kd', label: '龙骨深度', unit: 'mm', min: 10, max: 40, step: 1, defaultValue: 25 },
    { kind: 'number', key: 't', label: '翼尖小翼宽', unit: 'mm', min: 0, max: 25, step: 1, defaultValue: 0 },
    { kind: 'number', key: 'kdp', label: '机身张角', unit: '°', min: 6, max: 28, step: 1, defaultValue: 9 },
    { kind: 'number', key: 'di', label: '上反角', unit: '°', min: 0, max: 25, step: 1, defaultValue: 12 },
  ],
  build: buildRolledSparFamily,
};

export function makeParametricPlane(
  p: ({ fam: 'A' } & DartFamilyParams) | ({ fam: 'B' } & RolledSparFamilyParams),
): FoldDefinition {
  return p.fam === 'A' ? buildDartFamily(p) : buildRolledSparFamily(p);
}
