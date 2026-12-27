import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把尖头向下折 10.5 cm，与三角底边齐平。',
      do: (m) => m.fold({ a: [0, 105], b: [210, 105], move: m.pt(105, 0) }),
    },
    {
      text: '再把新的上边向下折 2.6 cm，加重平直前缘。',
      do: (m) => m.fold({ a: [0, 131], b: [210, 131], move: [105, 112] }),
    },
    { text: '沿中线对折（谷折）。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。平行于机腹、离机腹 1.8 cm 折下宽阔机翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 18);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '两侧翼尖向上折起 2.2 cm 高的大翼尖小翼。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 22);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 11, extra: FoldKit.tips(90) }),
};
