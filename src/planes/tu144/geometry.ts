import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '两条斜边折向中线，拉出超音速客机细长铅笔机身。',
      do: (m) => FoldKit.edgesToCentre(m, [105, 0], [0, 105], [210, 105]),
    },
    {
      text: '再将上段前缘向内细折一道，还原图-144 标志性的细长双三角前缘。',
      do: (m) => FoldKit.edgesToCentre(m, [105, 0], [0, 253.5], [210, 253.5]),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。从机头尖到机尾离腹 2.4 cm 折下修长超音速大后掠翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(105, 0), m.pt(129, 297)),
    },
    {
      text: '后缘轻翘 6° 补偿细长三角翼的抬头配平。',
      do: (m) => FoldKit.elevators(m, [10, 297], [78, 297], 9, 6),
    },
  ],
  pose: FoldKit.flyPose({ keel: 11, dihedral: 4, extra: FoldKit.elev(6) }),
};
