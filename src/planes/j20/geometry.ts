import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '两条斜边折向中线，拉出细长的歼-20 菱形前机身。',
      do: (m) => FoldKit.edgesToCentre(m, [105, 0], [0, 105], [210, 105]),
    },
    {
      text: '把尖头向下折至距顶边 8.2 cm，压实前段重心。',
      do: (m) => m.fold({ a: [0, 82], b: [210, 82], move: m.pt(105, 0) }),
    },
    {
      text: '把新平头再向下翻折 1.8 cm，露出梯形鸭翼前缘层次。',
      do: (m) => m.fold({ a: [0, 100], b: [210, 100], move: [105, 88] }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。从机头离腹 1.1 cm 到机尾离腹 2.5 cm 折下鸭式三角主翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(116, 100), m.pt(130, 297)),
    },
    {
      text: '翼尖折起 1.4 cm 外倾垂尾式小翼（展开至 108°），还原双外倾垂尾特征。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 14);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 5, extra: FoldKit.tips(108) }),
};
