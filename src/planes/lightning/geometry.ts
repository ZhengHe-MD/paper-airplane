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
      text: '把上边向下折 2.0 cm，再连续向下卷折 3 次，压出强壮的平直前缘翼梁。',
      note: '折痕距顶边：2.0、4.1、6.3、8.6 cm。',
      do: (m) => {
        [20, 41, 63, 86].forEach((y, i) =>
          m.fold({ a: [0, y], b: [297, y], move: [148.5, y - 5], arrow: i === 0 }),
        );
      },
    },
    { text: '沿中线对折（谷折），前缘翼梁包在里面。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。平行于机腹、离机腹 1.8 cm 折下平直主翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 18);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '两侧翼尖向上折起 2.5 cm 高的宽大立翼，神似 P-38 标志性的双尾撑结构。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 25);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 7, extra: FoldKit.tips(90) }),
  view: { yaw: -30, pitch: 42 },
};
