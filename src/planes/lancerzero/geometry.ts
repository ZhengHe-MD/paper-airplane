import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '两条斜边再折向中线，把机头收成极窄的长矛锥。',
      do: (m) => FoldKit.edgesToCentre(m, [105, 0], [0, 105], [210, 105]),
    },
    {
      text: '第三次将左右斜边再向中线窄折一道，强化前机身刚度。',
      do: (m) => FoldKit.edgesToCentre(m, [105, 0], [0, 253.5], [210, 253.5]),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。从机头尖到机尾离腹 2.0 cm 折下超窄超高速机翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(105, 0), m.pt(125, 297)),
    },
    {
      text: '翼尖向下微折 0.8 cm 下反稳定小翼，锁死高速滚转轴。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 8);
        FoldKit.winglets(m, a, b, out, false);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 10, dihedral: 3, extra: FoldKit.tips(90) }),
};
