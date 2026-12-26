import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    {
      text: '上边向下折 5 cm。',
      do: (m) => m.fold({ a: [0, 50], b: [210, 50], move: [105, 10] }),
    },
    {
      text: '连同折好的部分再向下对折两次，卷成一根 1.25 cm 宽、8 层厚的“梁”。',
      do: (m) => {
        m.fold({ a: [0, 75], b: [210, 75], move: [105, 60] });
        m.fold({ a: [0, 87.5], b: [210, 87.5], move: [105, 80], arrow: false });
      },
    },
    {
      text: '两个上角向后折（山折）到中线，连梁一起折。',
      do: (m) => {
        m.fold({ a: [105, 87.5], b: [0, 192.5], move: [2, 92], dir: 'mountain' });
        m.fold({ a: [105, 87.5], b: [210, 192.5], move: [208, 92], dir: 'mountain' });
      },
    },
    {
      text: '沿中线对折（谷折），梁在里面、背面的两个角在外面。',
      do: (m) => FoldKit.halve(m, 'valley'),
    },
    {
      text: '转成侧视。平行于机腹、离机腹 1.6 cm 折下机翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 16);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '沿原纸侧边 1 cm 折出翼尖，立起来。',
      do: (m) => FoldKit.winglets(m, m.pt(199.5, 297), m.pt(199.5, 190), m.pt(209, 280)),
    },
  ],
  pose: FoldKit.flyPose({ keel: 10, dihedral: 0, extra: FoldKit.tips(90) }),
};
