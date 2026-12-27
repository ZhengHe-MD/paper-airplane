import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    {
      text: '把上边向下折 4.0 cm，再向下对折一次（距原顶边 8.0 cm），做出厚实平前缘。',
      do: (m) => {
        m.fold({ a: [0, 40], b: [210, 40], move: [105, 10] });
        m.fold({ a: [0, 80], b: [210, 80], move: [105, 55], arrow: false });
      },
    },
    {
      text: '两个上角斜折向中线，做出平滑后掠机翼前缘。',
      do: (m) => {
        m.fold({ a: [105, 80], b: [0, 185], move: [5, 85] });
        m.fold({ a: [105, 80], b: [210, 185], move: [205, 85] });
      },
    },
    {
      text: '把最尖的机头向下折 2.6 cm，收成一个抗风钝鼻。',
      zoom: 1.8,
      do: (m) => m.fold({ a: [0, 106], b: [210, 106], move: m.pt(105, 80) }),
    },
    { text: '沿中线对折（谷折），机头厚层藏进机腹。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。平行于机腹、离机腹 2.0 cm 折下宽翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 20);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '两侧翼尖向下折出 1.6 cm 像水上飞机浮筒般的端板小翼。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 16);
        FoldKit.winglets(m, a, b, out, false);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 9, extra: FoldKit.tips(90) }),
};
