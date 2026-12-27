import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    {
      text: '把上边向下折 6.4 cm，做出大块前缘配重。',
      do: (m) => m.fold({ a: [0, 64], b: [210, 64], move: [105, 15] }),
    },
    {
      text: '两个上角大斜角折向中线（从底边上方 6 cm 处起折），保留宽厚平头。',
      do: (m) => {
        m.fold({ a: [72, 64], b: [0, 160], move: [5, 70] });
        m.fold({ a: [138, 64], b: [210, 160], move: [205, 70] });
      },
    },
    {
      text: '把顶部平边再向下卷折 3.2 cm，压实前缘梁。',
      do: (m) => m.fold({ a: [0, 96], b: [210, 96], move: [105, 72] }),
    },
    { text: '沿中线对折（谷折）。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。平行于机腹、离机腹 1.8 cm 折下宽阔多边形主翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 18);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '两侧翼尖向上折起 2.2 cm 高稳定翼。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 22);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 9, extra: FoldKit.tips(90) }),
};
