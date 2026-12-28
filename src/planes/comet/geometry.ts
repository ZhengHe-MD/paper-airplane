import { FoldKit, H, type FoldDefinition } from '@/engine/fold';

const oc = H.oc;

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '尖角向下折至距顶边 10.2 cm，保留长尾巴比例。',
      do: (m) => m.fold({ a: [0, 102], b: [210, 102], move: m.pt(105, 0) }),
    },
    {
      text: '左右上角折向中线，留出短小锁扣尖。',
      do: (m) => {
        m.fold({ a: [105, 102], b: [0, 200], move: [5, 106] });
        m.fold({ a: [105, 102], b: [210, 200], move: [205, 106] });
      },
    },
    {
      text: '小锁扣向上翻折锁紧彗核机头。',
      zoom: 2.3,
      do: (m) =>
        m.fold({
          a: [60, 200],
          b: [150, 200],
          move: m.pt(105, 0),
          only: (f) => oc(f)[1] < 102,
        }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。从机头离腹 1.0 cm 到机尾离腹 2.6 cm 斜折下彗尾式修长机翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(115, 102), m.pt(131, 297)),
    },
    {
      text: '翼尖折起 1.0 cm 纤细小翼。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 10);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 11, dihedral: 6, extra: FoldKit.tips(90) }),
};
