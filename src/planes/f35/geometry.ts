import { FoldKit, H, type FoldDefinition } from '@/engine/fold';

const oc = H.oc;

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把尖角向下折至距顶边 12.0 cm，叠出厚实胖硕机身。',
      do: (m) => m.fold({ a: [0, 120], b: [210, 120], move: m.pt(105, 0) }),
    },
    {
      text: '左右上角折向中线，留出锁扣三角。',
      do: (m) => {
        m.fold({ a: [105, 120], b: [0, 225], move: [5, 124] });
        m.fold({ a: [105, 120], b: [210, 225], move: [205, 124] });
      },
    },
    {
      text: '锁扣三角向上折起锁死机身。',
      zoom: 2.3,
      do: (m) =>
        m.fold({
          a: [60, 225],
          b: [150, 225],
          move: m.pt(105, 0),
          only: (f) => oc(f)[1] < 120,
        }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。离机腹 2.1 cm 平行折下宽大梯形隐身主翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 21);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '沿翼尖折起 1.4 cm 外倾双垂尾小翼（110°）。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 14);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 13, dihedral: 6, extra: FoldKit.tips(110) }),
};
