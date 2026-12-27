import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    {
      text: '把上边向下折 3.4 cm，再连续向下折两次（距顶边 6.8、10.2 cm），做出一把方正铲头。',
      do: (m) => {
        m.fold({ a: [0, 34], b: [210, 34], move: [105, 8] });
        m.fold({ a: [0, 68], b: [210, 68], move: [105, 48], arrow: false });
        m.fold({ a: [0, 102], b: [210, 102], move: [105, 82], arrow: false });
      },
    },
    { text: '沿中线对折（谷折），铲头厚层藏进中脊。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。平行于机腹、离机腹仅 1.4 cm 折下整片方正大翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 14);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '两侧外缘垂直向上折起 2.2 cm 高侧壁，活像一把会飞的方头铁铲。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 22);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 10, dihedral: 4, extra: FoldKit.tips(90) }),
};
