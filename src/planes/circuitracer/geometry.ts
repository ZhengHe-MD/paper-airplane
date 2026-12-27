import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 297,
  H: 210,
  steps: [
    {
      text: '横放 A4 纸。左右对折压出中线后展开。',
      do: (m) => m.crease({ a: [148.5, 0], b: [148.5, 210], move: [297, 105] }),
    },
    {
      text: '两个上角大幅斜折向中线，做出回旋翼的前缘斜度。',
      do: (m) => {
        m.fold({ a: [148.5, 0], b: [0, 148.5], move: [0, 0] });
        m.fold({ a: [148.5, 0], b: [297, 148.5], move: [297, 0] });
      },
    },
    {
      text: '把机头尖向下折 6.5 cm，压出稳重前缘配重。',
      do: (m) => m.fold({ a: [0, 65], b: [297, 65], move: m.pt(148.5, 0) }),
    },
    { text: '沿中线对折（谷折），机头配重收入内部。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。平行于机腹、离机腹 2.0 cm 折下宽阔回旋主翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 20);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '两侧翼尖折起 2.2 cm 高大翼尖小翼，帮助回旋时保持倾斜转弯半径。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 22);
        FoldKit.winglets(m, a, b, out);
      },
    },
    {
      text: '两翼后缘不对称上翘：转弯内侧翘 38°、外侧翘 18°，形成稳定的盘旋回飞力矩。',
      do: (m) => FoldKit.elevators(m, [275, 210], [169, 210], 14, 38, 18),
    },
  ],
  pose: FoldKit.flyPose({ keel: 14, dihedral: 10, extra: FoldKit.tips(90).concat(FoldKit.elev(38, 18)) }),
  view: { yaw: -30, pitch: 42 },
};
