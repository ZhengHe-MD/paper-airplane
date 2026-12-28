import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '两条斜边折向中线，做出枪骑兵修长优雅的细长机身。',
      do: (m) => FoldKit.edgesToCentre(m, [105, 0], [0, 105], [210, 105]),
    },
    {
      text: '再向中线窄折一次斜边，呈现出后掠高速突防时的纤细机首。',
      do: (m) => FoldKit.edgesToCentre(m, [105, 0], [0, 253.5], [210, 253.5]),
    },
    {
      text: '把前端尖角向下折 4.6 cm 增重机首。',
      do: (m) => m.fold({ a: [0, 46], b: [210, 46], move: m.pt(105, 0) }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。从机头离腹 0.9 cm 到机尾离腹 2.2 cm 折下大后掠枪骑兵机翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(114, 46), m.pt(127, 297)),
    },
  ],
  pose: FoldKit.flyPose({ keel: 10, dihedral: 4 }),
};
