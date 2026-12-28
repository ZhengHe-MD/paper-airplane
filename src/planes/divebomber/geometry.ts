import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把上半部向下折至距顶边 13.6 cm，压出极重前机身。',
      do: (m) => m.fold({ a: [0, 136], b: [210, 136], move: m.pt(105, 0) }),
    },
    {
      text: '把平头顶部再向下折 2.8 cm，重心高度集中于鼻端。',
      do: (m) => m.fold({ a: [0, 164], b: [210, 164], move: [105, 144] }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。离机腹 2.1 cm 平行折下宽厚俯冲拉起机翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 21);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '翼尖折起 1.5 cm 稳流小翼。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 15);
        FoldKit.winglets(m, a, b, out);
      },
    },
    {
      text: '后缘上翘 20° 提供强劲俯冲自动拉起力矩！',
      do: (m) => FoldKit.elevators(m, [18, 297], [84, 297], 13, 20),
    },
  ],
  pose: FoldKit.flyPose({ keel: 11, dihedral: 8, extra: FoldKit.tips(90).concat(FoldKit.elev(20)) }),
};
