import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '两侧斜边再折向中线，形成细长的日本长枪形轮廓。',
      do: (m) => FoldKit.edgesToCentre(m, [105, 0], [0, 105], [210, 105]),
    },
    { text: '沿中线向后对折（山折），机头与折边留在机身外侧。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。从机头尖出发，一直斜折到机尾离机腹 3.6 cm 处；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(105, 0), m.pt(69, 297)),
    },
  ],
  pose: FoldKit.flyPose({ keel: 14, dihedral: 4 }),
};
