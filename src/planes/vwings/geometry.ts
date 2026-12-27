import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 297,
  H: 210,
  steps: [
    {
      text: '横放 A4 纸。左右对折压出中线后展开。',
      do: (m) => m.crease({ a: [148.5, 0], b: [148.5, 210], move: [297, 105] }),
    },
    {
      text: '两个上角大幅斜折向中线。',
      do: (m) => {
        m.fold({ a: [148.5, 0], b: [0, 148.5], move: [0, 0] });
        m.fold({ a: [148.5, 0], b: [297, 148.5], move: [297, 0] });
      },
    },
    {
      text: '把机头尖向下折 5.5 cm，再把新顶边向下折 3.0 cm，做出厚重飞翼前缘。',
      do: (m) => {
        m.fold({ a: [0, 55], b: [297, 55], move: m.pt(148.5, 0) });
        m.fold({ a: [0, 85], b: [297, 85], move: [148.5, 62] });
      },
    },
    { text: '沿中线轻轻向后对折（山折），呈开放式纯 V 形飞翼。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。两侧翼尖折起 2.2 cm 宽小翼兼方向舵。',
      view: [['rotate', 90]],
      do: (m) => {
        const p = m.pt(22, 210);
        const q = m.pt(22, 130);
        const out = m.pt(2, 200);
        m.fold({ a: p, b: q, move: out, dir: 'valley', only: FoldKit.front(), name: 'tipF' });
        m.fold({
          a: p,
          b: q,
          move: out,
          dir: 'mountain',
          only: FoldKit.back(),
          name: 'tipB',
          anno: false,
        });
      },
    },
  ],
  pose: [
    { op: 'half', deg: 142, sym: true },
    { op: 'tipF', deg: 90 },
    { op: 'tipB', deg: 90 },
  ],
  view: { yaw: -30, pitch: 52 },
  cam: { az: -45, el: 38 },
};
