import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把上半部向下折至距顶边 9.4 cm。',
      do: (m) => m.fold({ a: [0, 94], b: [210, 94], move: m.pt(105, 0) }),
    },
    {
      text: '将左右新上角再折向中线，收紧中前机身。',
      do: (m) => {
        m.fold({ a: [105, 94], b: [0, 199], move: [5, 98] });
        m.fold({ a: [105, 94], b: [210, 199], move: [205, 98] });
      },
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。从机头离腹 1.1 cm 到机尾离腹 2.3 cm 折下精准直线镖翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(116, 94), m.pt(128, 297)),
    },
    {
      text: '翼尖折起 1.3 cm 方向稳流小翼。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 13);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 6, extra: FoldKit.tips(90) }),
};
