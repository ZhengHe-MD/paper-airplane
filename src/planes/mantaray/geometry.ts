import { FoldKit, type FoldDefinition } from '@/engine/fold';

const S = 210;

export const geometry: FoldDefinition = {
  W: S,
  H: S,
  steps: [
    { text: '取正方形折纸（21 × 21 cm）。纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把三角机头向下折 5.4 cm，做出魔鬼鱼厚重圆宽的头部前缘。',
      do: (m) => m.fold({ a: [0, 54], b: [S, 54], move: m.pt(S / 2, 0) }),
    },
    {
      text: '再把最上边向下折 2.8 cm，彻底压实前缘重心。',
      do: (m) => m.fold({ a: [0, 82], b: [S, 82], move: [S / 2, 60] }),
    },
    { text: '沿中线轻轻向后对折（山折），不要压死。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。两侧翼尖向外各折起 2.2 cm 宽小翼，展开成无龙骨的宽大魔鬼鱼飞翼。',
      view: [['rotate', 90]],
      do: (m) => {
        const p = m.pt(22, S);
        const q = m.pt(22, 110);
        const out = m.pt(2, S - 10);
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
    { op: 'half', deg: 135, sym: true },
    { op: 'tipF', deg: 85 },
    { op: 'tipB', deg: 85 },
  ],
  view: { yaw: -30, pitch: 52 },
  cam: { az: -45, el: 38 },
};
