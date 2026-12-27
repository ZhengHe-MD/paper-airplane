import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把三角机头向下折 7.5 cm。',
      do: (m) => m.fold({ a: [0, 75], b: [210, 75], move: m.pt(105, 0) }),
    },
    {
      text: '翻面。新的上方两角向中线合折，把箭头形状做宽做厚。',
      view: [['turn', 'v']],
      do: (m) => {
        m.fold({ a: [105, 75], b: [0, 180], move: [5, 80] });
        m.fold({ a: [105, 75], b: [210, 180], move: [205, 80] });
      },
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。平行于机腹、离机腹 2.4 cm 折下宽三角机翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 24);
        FoldKit.wings(m, p, q);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 16, dihedral: 7 }),
};
