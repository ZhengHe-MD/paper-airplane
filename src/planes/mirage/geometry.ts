import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把三角机头向下折 8.4 cm，把重心稳稳压到三角翼前段。',
      do: (m) => m.fold({ a: [0, 84], b: [210, 84], move: m.pt(105, 0) }),
    },
    {
      text: '新的上方两角再次折向中线，做出干净利落的法式纯无尾三角翼。',
      do: (m) => {
        m.fold({ a: [105, 84], b: [0, 189], move: [5, 88] });
        m.fold({ a: [105, 84], b: [210, 189], move: [205, 88] });
      },
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。从机头前缘直拉到机尾离机腹 2.2 cm 处折下宽大纯三角翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(98, 84), m.pt(83, 297)),
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 3 }),
};
