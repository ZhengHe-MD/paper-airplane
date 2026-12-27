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
      text: '把上边向下折 2.6 cm，再向下折 2.8 cm，做出厚实的十字前缘梁。',
      do: (m) => {
        m.fold({ a: [0, 26], b: [297, 26], move: [148.5, 6] });
        m.fold({ a: [0, 54], b: [297, 54], move: [148.5, 36], arrow: false });
      },
    },
    {
      text: '两个上角大斜角折向中线（距中线各留 2.0 cm），露出突出机鼻与平直肩翼。',
      do: (m) => {
        m.fold({ a: [128.5, 54], b: [0, 182.5], move: [5, 60] });
        m.fold({ a: [168.5, 54], b: [297, 182.5], move: [292, 60] });
      },
    },
    { text: '沿中线对折（谷折），所有前缘厚层包进深龙骨。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。平行于机腹、离机腹 2.4 cm 折下宽阔十字主翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 24);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '两侧翼尖向上折出 1.6 cm 小翼。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 16);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 9, extra: FoldKit.tips(90) }),
  view: { yaw: -30, pitch: 44 },
};
