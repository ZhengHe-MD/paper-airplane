import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 77,
  H: 155,
  steps: [
    { text: '取一张长宽约 2:1 的纸币（约 7.7 × 15.5 cm，竖放），纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把两条斜边再折向中线，充分利用 2:1 狭长比例收出喷气机鼻。',
      do: (m) => FoldKit.edgesToCentre(m, [38.5, 0], [0, 38.5], [77, 38.5]),
    },
    {
      text: '把最前端折向下方 2.4 cm 增重机首（真钞棉纤维纸韧性极佳）。',
      do: (m) => m.fold({ a: [0, 24], b: [77, 24], move: m.pt(38.5, 0) }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。离机腹 0.9 cm 平行折下袖珍高速喷气翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 9);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '翼尖折起 0.6 cm 微型竖直小翼。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 6);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 6, extra: FoldKit.tips(90) }),
};
