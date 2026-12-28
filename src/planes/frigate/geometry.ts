import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 297,
  H: 210,
  steps: [
    { text: '横放 A4 纸，左右对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    {
      text: '把上边向下折 1.9 cm。',
      do: (m) => m.fold({ a: [0, 19], b: [297, 19], move: [148.5, 4] }),
    },
    {
      text: '继续向下连续卷折 4 次，压出极细长的高展弦比军舰鸟主梁。',
      note: '折痕距原顶边：4.0、6.3、8.8、11.5 cm。',
      do: (m) => {
        const ys = [40, 63, 88, 115];
        ys.forEach((y, i) => m.fold({ a: [0, y], b: [297, y], move: [148.5, y - 5], arrow: i === 0 }));
      },
    },
    { text: '沿中线对折（谷折）。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。离机腹 1.7 cm 平行折下细长高展弦比军舰鸟翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 17);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '沿翼尖折起 1.4 cm 小翼。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 14);
        FoldKit.winglets(m, a, b, out);
      },
    },
    {
      text: '后缘轻翘 11° 锁定极低最小下沉率。',
      do: (m) => FoldKit.elevators(m, [18, 210], [130, 210], 11, 11),
    },
  ],
  pose: FoldKit.flyPose({ keel: 9, dihedral: 10, extra: FoldKit.tips(90).concat(FoldKit.elev(11)) }),
};
