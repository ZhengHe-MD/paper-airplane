import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    {
      text: '把上边向下折 4.6 cm，再向下折一次（距顶边 9.2 cm），让剩余机身呈规整矩形。',
      do: (m) => {
        m.fold({ a: [0, 46], b: [210, 46], move: [105, 10] });
        m.fold({ a: [0, 92], b: [210, 92], move: [105, 62], arrow: false });
      },
    },
    { text: '沿中线对折（谷折），前缘厚纸包在里面。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。平行于机腹、离机腹 2.0 cm 折下整片方方正正的矩形大翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 20);
        FoldKit.wings(m, p, q);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 10 }),
};
