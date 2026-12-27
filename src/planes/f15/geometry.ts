import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把机头尖向下折，折线距顶边 8.8 cm，加厚机身中前段。',
      do: (m) => m.fold({ a: [0, 88], b: [210, 88], move: m.pt(105, 0) }),
    },
    {
      text: '新的左右上角斜折向中线，做出尖锐雷达罩。',
      do: (m) => {
        m.fold({ a: [105, 88], b: [0, 193], move: [5, 92] });
        m.fold({ a: [105, 88], b: [210, 193], move: [205, 92] });
      },
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。平行于机腹、离机腹 1.8 cm 折下宽大鹰翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 18);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '两侧翼尖向上折起 2.4 cm 高的竖直双垂尾，还原 F-15 标志性双立尾轮廓。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 24);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 4, extra: FoldKit.tips(90) }),
};
