import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把尖头向下折，折线距顶边 11.8 cm。',
      do: (m) => m.fold({ a: [0, 118], b: [210, 118], move: m.pt(105, 0) }),
    },
    {
      text: '新的左右上角向中线合折，但顶边各留 1.2 cm 做出圆润机鼻。',
      do: (m) => {
        m.fold({ a: [93, 118], b: [0, 211], move: [5, 122] });
        m.fold({ a: [117, 118], b: [210, 211], move: [205, 122] });
      },
    },
    { text: '沿中线对折（谷折），机头纸层包入内部。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。平行于机腹、离机腹 1.6 cm 折下宽大三角翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 16);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '翼尖 1.5 cm 轻轻向上折起 60°。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 15);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 9, extra: FoldKit.tips(120) }),
};
