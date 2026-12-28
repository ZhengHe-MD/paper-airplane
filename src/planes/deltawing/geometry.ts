import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 210,
  steps: [
    { text: '取 21 cm 正方形折纸，纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线，正好把纸面折成等腰直角大三角。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '再把两条斜边向中线折一次，得到锐利 67.5° 后掠纯三角翼。',
      do: (m) => FoldKit.edgesToCentre(m, [105, 0], [0, 105], [210, 105]),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。离机腹 1.2 cm 平行折下纯几何三角翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 12);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '后缘微翘 9° 作为三角翼升降副翼。',
      do: (m) => FoldKit.elevators(m, [12, 210], [92, 210], 10, 9),
    },
  ],
  pose: FoldKit.flyPose({ keel: 16, dihedral: 7, extra: FoldKit.elev(9) }),
};
