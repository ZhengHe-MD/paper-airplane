import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '两条斜边向中线合折，拉出细长的标枪箭身。',
      do: (m) => FoldKit.edgesToCentre(m, [105, 0], [0, 105], [210, 105]),
    },
    {
      text: '把机头尖向下折 3.6 cm，为标枪前段增加配重并防折弯。',
      zoom: 1.8,
      do: (m) => m.fold({ a: [0, 36], b: [210, 36], move: m.pt(105, 0) }),
    },
    { text: '沿中线对折（谷折），前缘厚纸包在机腹内。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。从机头前缘下方 0.8 cm 到机尾离机腹 3.1 cm 折下机翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(113, 36), m.pt(136, 297)),
    },
    {
      text: '两侧翼尖向上折出 1.0 cm 小翼。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 10);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 5, extra: FoldKit.tips(90) }),
};
