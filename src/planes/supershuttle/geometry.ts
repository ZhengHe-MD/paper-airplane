import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把尖角向下折至距顶边 11.2 cm。',
      do: (m) => m.fold({ a: [0, 112], b: [210, 112], move: m.pt(105, 0) }),
    },
    {
      text: '再把机头平顶向下折 2.8 cm，叠出航天飞机式圆钝防热鼻锥。',
      do: (m) => m.fold({ a: [0, 140], b: [210, 140], move: [105, 118] }),
    },
    {
      text: '将左右外侧上角折向中线，收出前缘双三角边条。',
      do: (m) => {
        m.fold({ a: [105, 140], b: [0, 245], move: [5, 145] });
        m.fold({ a: [105, 140], b: [210, 245], move: [205, 145] });
      },
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。平行于机腹、离机腹 2.1 cm 折下双三角大翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 21);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '沿翼尖折起 1.6 cm 竖直小翼。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 16);
        FoldKit.winglets(m, a, b, out);
      },
    },
    {
      text: '后缘微翘约 10° 作升降副翼，模拟航天飞机无动力进近滑翔。',
      do: (m) => FoldKit.elevators(m, [18, 297], [84, 297], 11, 10),
    },
  ],
  pose: FoldKit.flyPose({ keel: 14, dihedral: 7, extra: FoldKit.tips(90).concat(FoldKit.elev(10)) }),
};
