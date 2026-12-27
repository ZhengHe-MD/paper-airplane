import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把机头尖向下折到底边方向，折线距顶边 11.2 cm。',
      do: (m) => m.fold({ a: [0, 112], b: [210, 112], move: m.pt(105, 0) }),
    },
    {
      text: '翻面。左右上角折向中线，让机头前缘光滑连贯。',
      view: [['turn', 'v']],
      do: (m) => {
        m.fold({ a: [105, 112], b: [0, 217], move: [5, 116] });
        m.fold({ a: [105, 112], b: [210, 217], move: [205, 116] });
      },
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。折下微斜长翼：机头离机腹 1.2 cm，机尾离机腹 2.4 cm；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(93, 112), m.pt(81, 297)),
    },
    {
      text: '两侧翼尖向上折起 1.2 cm 小翼。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 12);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 7, extra: FoldKit.tips(90) }),
};
