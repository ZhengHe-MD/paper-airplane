import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把尖角向下折至距顶边 11.6 cm。',
      do: (m) => m.fold({ a: [0, 116], b: [210, 116], move: m.pt(105, 0) }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。平行于机腹、离机腹 1.6 cm 折下超大升力特技翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 16);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '翼尖折起 1.5 cm 小翼，防止翻筋斗时侧偏滚转。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 15);
        FoldKit.winglets(m, a, b, out);
      },
    },
    {
      text: '两侧机翼后缘明显向上翘起约 28° 作为大舵效升降舵。',
      do: (m) => FoldKit.elevators(m, [18, 297], [88, 297], 14, 28),
    },
  ],
  pose: FoldKit.flyPose({ keel: 14, dihedral: 9, extra: FoldKit.tips(90).concat(FoldKit.elev(28)) }),
};
