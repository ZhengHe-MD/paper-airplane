import { FoldKit, type FoldDefinition } from '@/engine/fold';

const S = 210;

export const geometry: FoldDefinition = {
  W: S,
  H: S,
  steps: [
    { text: '取正方形折纸（21 × 21 cm）。纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    {
      text: '把上边向下折 1.8 cm。',
      do: (m) => m.fold({ a: [0, 18], b: [S, 18], move: [S / 2, 5] }),
    },
    {
      text: '连同折好的部分再向下连续卷折 3 次，压成方纸滑翔机的前缘配重梁。',
      note: '折痕距顶边：3.7、5.7、7.8 cm。',
      do: (m) => {
        [37, 57, 78].forEach((y, i) =>
          m.fold({ a: [0, y], b: [S, y], move: [S / 2, y - 5], arrow: i === 0 }),
        );
      },
    },
    { text: '沿中线对折（谷折），卷边包在机身里面。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。平行于机腹、离机腹 1.8 cm 折下宽翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 18);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '两侧翼尖向上折起 1.2 cm 小翼。',
      do: (m) => FoldKit.winglets(m, m.pt(S - 12, S), m.pt(S - 12, 95), m.pt(S - 2, 180)),
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 8, extra: FoldKit.tips(90) }),
  view: { yaw: -30, pitch: 44 },
};
