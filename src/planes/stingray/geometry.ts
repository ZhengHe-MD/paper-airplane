import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把三角机头向下折到底边方向（折线距顶边 11.8 cm）。',
      do: (m) => m.fold({ a: [0, 118], b: [210, 118], move: m.pt(105, 0) }),
    },
    {
      text: '新的左右上角再折向中线，做出宽大饱满的黄貂鱼菱形前缘。',
      do: (m) => {
        m.fold({ a: [105, 118], b: [0, 223], move: [5, 122] });
        m.fold({ a: [105, 118], b: [210, 223], move: [205, 122] });
      },
    },
    { text: '沿中线轻轻向后对折（山折），不做机腹龙骨，保留纯粹无尾飞翼造型。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。两侧翼尖各折起 2.2 cm 宽小翼。',
      view: [['rotate', 90]],
      do: (m) => {
        const p = m.pt(22, 297);
        const q = m.pt(22, 240);
        const out = m.pt(2, 285);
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
    { op: 'half', deg: 132, sym: true },
    { op: 'tipF', deg: 90 },
    { op: 'tipB', deg: 90 },
  ],
  view: { yaw: -30, pitch: 52 },
  cam: { az: -45, el: 38 },
};
