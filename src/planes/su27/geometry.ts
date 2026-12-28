import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '两条斜边折向中线，勾勒出苏-27 优雅修长的机鼻与边条。',
      do: (m) => FoldKit.edgesToCentre(m, [105, 0], [0, 105], [210, 105]),
    },
    {
      text: '把最前端折向下方 6.2 cm 增重机鼻。',
      do: (m) => m.fold({ a: [0, 62], b: [210, 62], move: m.pt(105, 0) }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。离机腹 1.9 cm 平行折下宽翼身融合主翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 19);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '沿翼尖折起 1.6 cm 直立双垂尾式大端板。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 16);
        FoldKit.winglets(m, a, b, out);
      },
    },
    {
      text: '后缘轻翘 10° 提升大迎角过失速稳定性。',
      do: (m) => FoldKit.elevators(m, [18, 297], [84, 297], 11, 10),
    },
  ],
  pose: FoldKit.flyPose({ keel: 14, dihedral: 6, extra: FoldKit.tips(90).concat(FoldKit.elev(10)) }),
};
