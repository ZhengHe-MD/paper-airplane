import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '两条斜边折向中线，做出雨燕细窄疾飞的身体。',
      do: (m) => FoldKit.edgesToCentre(m, [105, 0], [0, 105], [210, 105]),
    },
    {
      text: '把机头尖向下折 5.5 cm 配重。',
      do: (m) => m.fold({ a: [0, 55], b: [210, 55], move: m.pt(105, 0) }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。折下灵巧后掠翼：机头离机腹 1.0 cm，机尾离机腹 2.4 cm；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(95, 55), m.pt(81, 297)),
    },
    {
      text: '机翼后缘向上折起 28° 灵敏升降舵，用力一扔就会迅猛拉起翻跃。',
      do: (m) => FoldKit.elevators(m, [0, 297], [81, 297], 12, 28),
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 5, extra: FoldKit.elev(28) }),
};
