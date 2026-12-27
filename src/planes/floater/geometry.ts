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
      text: '把上边向下折 2.2 cm。',
      do: (m) => m.fold({ a: [0, 22], b: [297, 22], move: [148.5, 6] }),
    },
    {
      text: '连同折好的部分再向下卷折 2 次，留出超大翼面面积。',
      note: '折痕距顶边：4.5、6.9 cm。',
      do: (m) => {
        [45, 69].forEach((y, i) =>
          m.fold({ a: [0, y], b: [297, y], move: [148.5, y - 5], arrow: i === 0 }),
        );
      },
    },
    { text: '沿中线对折（谷折），卷边包在里面。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。平行于机腹、离机腹 2.2 cm 折下超宽机翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 22);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '两侧翼尖向上折起 1.4 cm 小翼。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 14);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 11, extra: FoldKit.tips(90) }),
  view: { yaw: -30, pitch: 42 },
};
