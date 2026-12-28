import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把上半部向下折至距顶边 10.6 cm，模拟 F-86 标志性平口机头进气道。',
      do: (m) => m.fold({ a: [0, 106], b: [210, 106], move: m.pt(105, 0) }),
    },
    {
      text: '左右上角向中线斜折，留出 1.8 cm 宽的机头进气口平端。',
      do: (m) => {
        m.fold({ a: [96, 106], b: [0, 202], move: [5, 112] });
        m.fold({ a: [114, 106], b: [210, 202], move: [205, 112] });
      },
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。离机腹 2.1 cm 平行折下 35° 经典后掠佩刀翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 21);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '沿翼尖折起 1.2 cm 稳流小翼。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 12);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 7, extra: FoldKit.tips(90) }),
};
