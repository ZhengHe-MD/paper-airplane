import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把三角机头向下折 5.8 cm，留出蜂头般的短重配重。',
      do: (m) => m.fold({ a: [0, 58], b: [210, 58], move: m.pt(105, 0) }),
    },
    {
      text: '把折好的上边左右两角再次折向中线，露出锋利的前缘。',
      do: (m) => {
        m.fold({ a: [105, 58], b: [0, 163], move: [5, 62] });
        m.fold({ a: [105, 58], b: [210, 163], move: [205, 62] });
      },
    },
    { text: '沿中线对折（谷折），机头配重包在机身里面。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。折下敏捷高速机翼：机头离机腹 1.4 cm，机尾离机腹 2.8 cm；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(119, 58), m.pt(133, 297)),
    },
  ],
  pose: FoldKit.flyPose({ keel: 14, dihedral: 5 }),
};
