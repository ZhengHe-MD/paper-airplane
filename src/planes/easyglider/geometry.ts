import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线，边缘对齐不留缝隙。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把上半部分向下折，折线距顶边 11.8 cm。',
      do: (m) => m.fold({ a: [0, 118], b: [210, 118], move: m.pt(105, 0) }),
    },
    {
      text: '再把新的平头顶部向下折 1.8 cm，增厚前缘配重带。',
      do: (m) => m.fold({ a: [0, 136], b: [210, 136], move: [105, 124] }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。平行于机腹、离机腹 2.0 cm 折下超宽机翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 20);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '平行于翼尖折起 1.4 cm 小翼，保持轻飘转弯时的横向稳定。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 14);
        FoldKit.winglets(m, a, b, out);
      },
    },
    {
      text: '机翼后缘轻轻上翘约 11° 作升降舵。',
      do: (m) => FoldKit.elevators(m, [14, 297], [85, 297], 12, 11),
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 10, extra: FoldKit.tips(90).concat(FoldKit.elev(11)) }),
};
