import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把上半部向下折至距顶边 12.4 cm。',
      do: (m) => m.fold({ a: [0, 124], b: [210, 124], move: m.pt(105, 0) }),
    },
    {
      text: '将左右外侧上角折向中线，留出宽平层云鼻端。',
      do: (m) => {
        m.fold({ a: [88, 124], b: [0, 212], move: [5, 130] });
        m.fold({ a: [122, 124], b: [210, 212], move: [205, 130] });
      },
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。平行于机腹、离机腹 1.9 cm 折下平直巡航机翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 19);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '沿翼尖折起 1.3 cm 端板小翼。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 13);
        FoldKit.winglets(m, a, b, out);
      },
    },
    {
      text: '后缘轻翘 8° 保持平直长巡航。',
      do: (m) => FoldKit.elevators(m, [16, 297], [86, 297], 11, 8),
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 9, extra: FoldKit.tips(90).concat(FoldKit.elev(8)) }),
};
