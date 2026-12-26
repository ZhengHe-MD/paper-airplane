import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    {
      text: '沿对角线把右上角折到左边：上边贴着左边。',
      do: (m) => m.fold({ a: [0, 0], b: [210, 210], move: [210, 0] }),
    },
    {
      text: '再把左上的尖角折到右边，形成一个左右对称、4 层厚的三角机头。',
      do: (m) => m.fold({ a: [105, 105], b: [0, 210], move: [8, 8] }),
    },
    {
      text: '把三角的尖向下折到底边。',
      do: (m) => m.fold({ a: [0, 157.5], b: [210, 157.5], move: [105, 110] }),
    },
    { text: '沿中线对折（谷折），机头的层留在里面。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。离机腹约 1.7 cm，平行于机腹折下机翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 17);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '两侧翼尖各折起约 1.4 cm 当小翼。',
      do: (m) => FoldKit.winglets(m, m.pt(196, 297), m.pt(196, 215), m.pt(209, 260)),
    },
  ],
  pose: FoldKit.flyPose({ keel: 10, dihedral: 0, extra: FoldKit.tips(90) }),
};
