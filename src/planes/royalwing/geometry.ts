import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把机头尖向下折，折线距顶边 11.0 cm。',
      do: (m) => m.fold({ a: [0, 110], b: [210, 110], move: m.pt(105, 0), name: 'crownDown' }),
    },
    {
      text: '把折下来的尖端往上折回 3.2 cm，在机身正中叠出王冠形配重。',
      do: (m) =>
        m.fold({
          a: [0, 188],
          b: [210, 188],
          move: m.pt(105, 0),
          only: FoldKit.movedBy('crownDown'),
        }),
    },
    {
      text: '新的左右上角斜折向中线，留出 2 cm 平顶。',
      do: (m) => {
        m.fold({ a: [95, 110], b: [0, 205], move: [5, 115] });
        m.fold({ a: [115, 110], b: [210, 205], move: [205, 115] });
      },
    },
    { text: '沿中线对折（谷折），王冠配重包入内部。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。平行于机腹、离机腹 1.8 cm 折下宽阔主翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 18);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '两侧翼尖向上折起 1.6 cm 小翼。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 16);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 8, extra: FoldKit.tips(90) }),
};
