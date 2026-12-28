import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 297,
  H: 210,
  steps: [
    { text: '横放 A4 纸，左右对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    {
      text: '上边向下折 1.6 cm。',
      do: (m) => m.fold({ a: [0, 16], b: [297, 16], move: [148.5, 4] }),
    },
    {
      text: '继续向下轻卷 2 次（距顶边 3.4、5.4 cm），把几乎整张纸都留作巨大轻质翼面！',
      do: (m) => {
        m.fold({ a: [0, 34], b: [297, 34], move: [148.5, 24], arrow: true });
        m.fold({ a: [0, 54], b: [297, 54], move: [148.5, 44], arrow: false });
      },
    },
    { text: '沿中线对折（谷折）。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。离机腹仅 1.2 cm 折下超宽超轻悬停翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 12);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '后缘轻翘 13° 进一步降低巡航速度，甚至可以用纸板托着气流当漫步滑翔机玩！',
      do: (m) => FoldKit.elevators(m, [16, 210], [134, 210], 12, 13),
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 12, extra: FoldKit.elev(13) }),
};
