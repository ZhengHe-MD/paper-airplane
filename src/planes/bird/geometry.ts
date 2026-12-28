import { FoldKit, H, type FoldDefinition } from '@/engine/fold';

const oc = H.oc;

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把上半部向下折至距顶边 13.4 cm。',
      do: (m) => m.fold({ a: [0, 134], b: [210, 134], move: m.pt(105, 0) }),
    },
    {
      text: '新的左右上角再折向中线，留出底端锁定三角。',
      do: (m) => {
        m.fold({ a: [105, 134], b: [0, 239], move: [5, 138] });
        m.fold({ a: [105, 134], b: [210, 239], move: [205, 138] });
      },
    },
    {
      text: '把底部露出的锁片向上翻折扣紧前翼。',
      zoom: 2.3,
      do: (m) =>
        m.fold({
          a: [60, 239],
          b: [150, 239],
          move: m.pt(105, 0),
          only: (f) => oc(f)[1] < 134,
        }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。从机头离腹 1.4 cm 到机尾离腹 2.0 cm 折下展长匀称的鸟翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(119, 134), m.pt(125, 297)),
    },
    {
      text: '沿翼尖折起 1.1 cm 轻盈小翼。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 11);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 7, extra: FoldKit.tips(90) }),
};
