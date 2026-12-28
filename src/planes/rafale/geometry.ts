import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '两条斜边折向中线，拉出法式战机利落尖鼻。',
      do: (m) => FoldKit.edgesToCentre(m, [105, 0], [0, 105], [210, 105]),
    },
    {
      text: '尖头向下折 7.2 cm，让前段重心精准前移。',
      do: (m) => m.fold({ a: [0, 72], b: [210, 72], move: m.pt(105, 0) }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。从机头离腹 1.3 cm 到机尾离腹 2.1 cm 折下复合三角主翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(118, 72), m.pt(126, 297)),
    },
    {
      text: '后缘上翘 9° 作三角翼升降副翼。',
      do: (m) => FoldKit.elevators(m, [14, 297], [84, 297], 11, 9),
    },
  ],
  pose: FoldKit.flyPose({ keel: 13, dihedral: 6, extra: FoldKit.elev(9) }),
};
