import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把尖头向下折 8.6 cm。',
      do: (m) => m.fold({ a: [0, 86], b: [210, 86], move: m.pt(105, 0) }),
    },
    {
      text: '再把新的上边向下折 3.4 cm，叠成无畏舰般厚重的防撞平鼻。',
      do: (m) => m.fold({ a: [0, 120], b: [210, 120], move: [105, 95] }),
    },
    {
      text: '新的左右上角斜折向中线，收尖机头两侧。',
      do: (m) => {
        m.fold({ a: [105, 120], b: [0, 225], move: [5, 125] });
        m.fold({ a: [105, 120], b: [210, 225], move: [205, 125] });
      },
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。折下重型长程翼：机头离机腹 1.2 cm，机尾离机腹 2.4 cm；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(93, 120), m.pt(81, 297)),
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 6 }),
};
