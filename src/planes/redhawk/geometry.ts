import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '尖角向下折至距顶边 13.0 cm。',
      do: (m) => m.fold({ a: [0, 130], b: [210, 130], move: m.pt(105, 0) }),
    },
    {
      text: '左右上角折向中线，留出圆厚胸脊。',
      do: (m) => {
        m.fold({ a: [96, 130], b: [0, 226], move: [5, 135] });
        m.fold({ a: [114, 130], b: [210, 226], move: [205, 135] });
      },
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。离机腹 1.9 cm 平行折下宽大热气流主翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 19);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '沿翼尖折起 1.5 cm 鹰梢飞羽小翼。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 15);
        FoldKit.winglets(m, a, b, out);
      },
    },
    {
      text: '后缘微翘 12° 辅助热气流温和盘旋。',
      do: (m) => FoldKit.elevators(m, [18, 297], [84, 297], 11, 12),
    },
  ],
  pose: FoldKit.flyPose({ keel: 11, dihedral: 10, extra: FoldKit.tips(90).concat(FoldKit.elev(12)) }),
};
