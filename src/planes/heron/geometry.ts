import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 297,
  H: 210,
  steps: [
    { text: '横放 A4 纸，左右对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    {
      text: '把上边向下折 2.4 cm。',
      do: (m) => m.fold({ a: [0, 24], b: [297, 24], move: [148.5, 6] }),
    },
    {
      text: '继续向下卷折 2 次，留出极其宽阔舒展的苍鹭大翼。',
      note: '折痕距原顶边：5.0、7.8 cm。',
      do: (m) => {
        m.fold({ a: [0, 50], b: [297, 50], move: [148.5, 36], arrow: true });
        m.fold({ a: [0, 78], b: [297, 78], move: [148.5, 64], arrow: false });
      },
    },
    { text: '沿中线对折（谷折），把轻质前梁夹进机腹。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。离机腹 1.8 cm 平行折下超低翼载荷巨翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 18);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '沿翼尖折起 1.6 cm 柔和稳流小翼。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 16);
        FoldKit.winglets(m, a, b, out);
      },
    },
    {
      text: '后缘轻翘 9° 让它在极慢速下依然稳稳托住机身。',
      do: (m) => FoldKit.elevators(m, [18, 210], [128, 210], 12, 9),
    },
  ],
  pose: FoldKit.flyPose({ keel: 10, dihedral: 11, extra: FoldKit.tips(90).concat(FoldKit.elev(9)) }),
};
