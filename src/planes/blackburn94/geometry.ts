import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    {
      text: '把上边向下折 2.0 cm，作为前缘梁第一折。',
      do: (m) => m.fold({ a: [0, 20], b: [210, 20], move: [105, 5] }),
    },
    {
      text: '连同折好的部分继续向下卷折 5 次，每次略宽 1.5 mm，把前缘重心做得更集中。',
      note: '折痕距原顶边：4.15、6.45、8.90、11.50、14.25 cm。',
      do: (m) => {
        const ys = [41.5, 64.5, 89, 115, 142.5];
        ys.forEach((y, i) => m.fold({ a: [0, y], b: [210, y], move: [105, y - 5], arrow: i === 0 }));
      },
    },
    { text: '沿中线对折（谷折），前缘卷梁包进机腹内侧。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。平行于机腹、离机腹 2.4 cm 折下宽大机翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 24);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '沿翼尖外缘平行折起 1.6 cm 宽的竖直小翼，稳定高抛改平姿态。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 16);
        FoldKit.winglets(m, a, b, out);
      },
    },
    {
      text: '两侧机翼后缘轻轻上翘约 13° 作升降舵。',
      do: (m) => FoldKit.elevators(m, [186, 297], [130, 297], 12, 13),
    },
  ],
  pose: FoldKit.flyPose({ keel: 9, dihedral: 9, extra: FoldKit.tips(90).concat(FoldKit.elev(13)) }),
};
