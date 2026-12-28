import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把尖角向下折至距顶边 10.4 cm，收成紧凑轻型战机长度。',
      do: (m) => m.fold({ a: [0, 104], b: [210, 104], move: m.pt(105, 0) }),
    },
    {
      text: '把左右上角对称斜折向中线，做出紧凑前缘鸭翼棱线。',
      do: (m) => {
        m.fold({ a: [105, 104], b: [0, 209], move: [5, 108] });
        m.fold({ a: [105, 104], b: [210, 209], move: [205, 108] });
      },
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。离机腹 1.8 cm 平行折下短距起降宽三角翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 18);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '翼尖折起 1.1 cm 紧凑小翼。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 11);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 7, extra: FoldKit.tips(90) }),
};
