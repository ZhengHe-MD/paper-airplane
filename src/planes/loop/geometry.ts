import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 297,
  H: 210,
  steps: [
    {
      text: '横放。左右对折压出中线后展开。',
      do: (m) => m.crease({ a: [148.5, 0], b: [148.5, 210], move: [297, 105] }),
    },
    {
      text: '左上角折到中线上：折痕从左下角出发。右上角同样。',
      do: (m) => {
        m.fold({ a: [0, 210], b: [86.99, 0], move: [0, 0] });
        m.fold({ a: [297, 210], b: [210.01, 0], move: [297, 0] });
      },
    },
    {
      text: '上边向下折 1.25 cm。',
      do: (m) => m.fold({ a: [0, 12.5], b: [297, 12.5], move: [148.5, 5] }),
    },
    {
      text: '再连续向下卷折 3 次（每次 1.25 cm），卷边压住两个角尖。',
      do: (m) =>
        [25, 37.5, 50].forEach((y, i) =>
          m.fold({ a: [0, y], b: [297, y], move: [148.5, y - 4], arrow: i === 0 }),
        ),
    },
    { text: '沿中线对折（谷折），卷边和翼片留在里面。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。平行于机腹、离机腹 2.5 cm 折下机翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 25);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '两侧机翼后缘各向上翘起 1.5 cm，角度要大（约 40°），这是它会翻筋斗的关键。',
      do: (m) => FoldKit.elevators(m, [297, 210], [173.5, 210], 15, 40),
    },
  ],
  pose: FoldKit.flyPose({ keel: 16, dihedral: 4, extra: FoldKit.elev(40) }),
};
