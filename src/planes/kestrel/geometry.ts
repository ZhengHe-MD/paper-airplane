import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    {
      text: '把上边向下折 2.1 cm。',
      do: (m) => m.fold({ a: [0, 21], b: [210, 21], move: [105, 5] }),
    },
    {
      text: '继续向下卷折 4 次，每次略宽 1.5 mm，压出轻巧紧实的前缘梁。',
      note: '折痕距原顶边：4.35、6.75、9.30、12.00 cm。',
      do: (m) => {
        const ys = [43.5, 67.5, 93, 120];
        ys.forEach((y, i) => m.fold({ a: [0, y], b: [210, y], move: [105, y - 4], arrow: i === 0 }));
      },
    },
    { text: '沿中线对折（谷折）。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。离机腹 1.7 cm 平行折下轻盈广翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 17);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '沿翼尖折起 1.2 cm 小翼。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 12);
        FoldKit.winglets(m, a, b, out);
      },
    },
    {
      text: '后缘上翘 15° 实现极低失速速度，逆微风甚至能短暂“定风悬停”。',
      do: (m) => FoldKit.elevators(m, [186, 297], [122, 297], 12, 15),
    },
  ],
  pose: FoldKit.flyPose({ keel: 10, dihedral: 10, extra: FoldKit.tips(90).concat(FoldKit.elev(15)) }),
};
