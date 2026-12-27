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
      text: '两个上角小幅斜折，把翼尖前缘削成流线斜角。',
      do: (m) => {
        m.fold({ a: [72, 0], b: [0, 210], move: [0, 0] });
        m.fold({ a: [225, 0], b: [297, 210], move: [297, 0] });
      },
    },
    {
      text: '把上边向下折 1.6 cm，再连续向下卷折 4 次，卷出笔直细长的前缘大梁。',
      note: '折痕距顶边：1.6、3.4、5.4、7.6、10.0 cm。',
      do: (m) => {
        [16, 34, 54, 76, 100].forEach((y, i) =>
          m.fold({ a: [0, y], b: [297, y], move: [148.5, y - 5], arrow: i === 0 }),
        );
      },
    },
    { text: '沿中线对折（谷折），前缘大梁包在里面。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。平行于机腹、离机腹 1.8 cm 折下超大展弦比长翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 18);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '两侧翼尖向上折起 1.6 cm 竖直小翼，减小长翼翼尖涡阻力。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 16);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 10, extra: FoldKit.tips(90) }),
  view: { yaw: -30, pitch: 40 },
};
