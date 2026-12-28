import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '两条斜边折向中线，塑造出 A-12 比黑鸟更修长轻盈的脊边前机身。',
      do: (m) => FoldKit.edgesToCentre(m, [105, 0], [0, 105], [210, 105]),
    },
    {
      text: '把最前端折向下方 4.8 cm 增重机鼻。',
      do: (m) => m.fold({ a: [0, 48], b: [210, 48], move: m.pt(105, 0) }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。从机头离腹 0.9 cm 到机尾离腹 2.6 cm 折下高空三马赫细长三角翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(114, 48), m.pt(131, 297)),
    },
    {
      text: '沿翼尖折起 1.2 cm 内倾式双垂尾小翼（78° 略内倾），还原臭鼬工厂招牌设计！',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 12);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 10, dihedral: 4, extra: FoldKit.tips(78) }),
};
