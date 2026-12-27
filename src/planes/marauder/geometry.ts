import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '再把两条斜边折向中线，收尖机身。',
      do: (m) => FoldKit.edgesToCentre(m, [105, 0], [0, 105], [210, 105]),
    },
    {
      text: '把前段向下折 9.5 cm，做出紧凑重鼻。',
      do: (m) => m.fold({ a: [0, 95], b: [210, 95], move: m.pt(105, 0) }),
    },
    {
      text: '把新的两个上角再次向中线折齐。',
      do: (m) => {
        m.fold({ a: [105, 95], b: [0, 200], move: [5, 100] });
        m.fold({ a: [105, 95], b: [210, 200], move: [205, 100] });
      },
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。折下机翼：机头处离机腹 1.1 cm，机尾处 2.4 cm；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(94, 95), m.pt(81, 297)),
    },
    {
      text: '翼尖向上折出 1.6 cm 宽的大号小翼，兼具垂尾稳定效果。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 16);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 5, extra: FoldKit.tips(90) }),
};
