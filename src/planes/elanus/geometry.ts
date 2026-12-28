import { FoldKit, H, type FoldDefinition } from '@/engine/fold';

const oc = H.oc;

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '尖角向下折至距顶边 13.6 cm。',
      do: (m) => m.fold({ a: [0, 136], b: [210, 136], move: m.pt(105, 0) }),
    },
    {
      text: '左右上角折向中线，留出中央锁片。',
      do: (m) => {
        m.fold({ a: [105, 136], b: [0, 241], move: [5, 140] });
        m.fold({ a: [105, 136], b: [210, 241], move: [205, 140] });
      },
    },
    {
      text: '把露出的中央锁片向上折紧。',
      zoom: 2.3,
      do: (m) =>
        m.fold({
          a: [60, 241],
          b: [150, 241],
          move: m.pt(105, 0),
          only: (f) => oc(f)[1] < 136,
        }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。机头离腹 1.1 cm、机尾离腹 2.5 cm 斜折下细腰鸢翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(116, 136), m.pt(130, 297)),
    },
    {
      text: '沿翼尖折起 1.8 cm 醒目高小翼，像黑翅鸢收拢的翼梢羽。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 18);
        FoldKit.winglets(m, a, b, out);
      },
    },
    {
      text: '后缘轻翘 10° 提升悬停滑翔升力。',
      do: (m) => FoldKit.elevators(m, [20, 297], [80, 297], 11, 10),
    },
  ],
  pose: FoldKit.flyPose({ keel: 11, dihedral: 10, extra: FoldKit.tips(90).concat(FoldKit.elev(10)) }),
};
