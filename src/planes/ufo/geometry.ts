import { FoldKit, type FoldDefinition } from '@/engine/fold';

const S = 210;

export const geometry: FoldDefinition = {
  W: S,
  H: S,
  steps: [
    { text: '取正方形折纸（21 × 21 cm）。纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    {
      text: '把上边连续向下卷折 3 次（距顶边 2.2、4.5、6.9 cm），做飞碟前缘配重。',
      do: (m) => {
        [22, 45, 69].forEach((y, i) =>
          m.fold({ a: [0, y], b: [S, y], move: [S / 2, y - 6], arrow: i === 0 }),
        );
      },
    },
    {
      text: '把上下左右四个外角各向内小折 3.2 cm，把正方形修成酷似飞碟的八边形圆盘。',
      do: (m) => {
        m.fold({ a: [0, 101], b: [32, 69], move: [0, 69] });
        m.fold({ a: [S, 101], b: [S - 32, 69], move: [S, 69] });
        m.fold({ a: [0, S - 32], b: [32, S], move: [0, S] });
        m.fold({ a: [S, S - 32], b: [S - 32, S], move: [S, S] });
      },
    },
    { text: '沿中线极轻地向后对折（山折），不要压死。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。在两侧外缘各轻折起 1.2 cm 宽的微弧飞碟边沿，然后展开成宽平浅拱圆盘。',
      view: [['rotate', 90]],
      do: (m) => {
        const p = m.pt(12, S - 35);
        const q = m.pt(12, 105);
        const out = m.pt(1, 140);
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
    { op: 'half', deg: 152, sym: true },
    { op: 'tipF', deg: 135 },
    { op: 'tipB', deg: 135 },
  ],
  view: { yaw: -30, pitch: 54 },
  cam: { az: -45, el: 40 },
};
