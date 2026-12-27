import { FoldKit, H, type FoldDefinition } from '@/engine/fold';

const oc = H.oc;

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把机头深度向下折，折线距顶边 14.0 cm，尖端几乎贴到底边。',
      do: (m) => m.fold({ a: [0, 140], b: [210, 140], move: m.pt(105, 0) }),
    },
    {
      text: '新的左右上角向中线合折，下方露出厚实的大号三角锁片。',
      do: (m) => {
        m.fold({ a: [105, 140], b: [0, 245], move: [5, 144] });
        m.fold({ a: [105, 140], b: [210, 245], move: [205, 144] });
      },
    },
    {
      text: '把大号三角锁片向上折死，把机身前段牢牢锁成一体。',
      zoom: 2,
      do: (m) =>
        m.fold({
          a: [50, 245],
          b: [160, 245],
          move: m.pt(105, 0),
          only: (f) => oc(f)[1] < 140,
        }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。折下结实斜翼：机头处离机腹 1.0 cm，机尾处离机腹 3.4 cm；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(95, 140), m.pt(71, 297)),
    },
    {
      text: '翼尖折起 1.2 cm 竖直小翼。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 12);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 7, extra: FoldKit.tips(90) }),
};
