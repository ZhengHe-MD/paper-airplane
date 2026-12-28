import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    {
      text: '上边直接向下折 3.4 cm，形成宽大方正的巡查官前缘。',
      do: (m) => m.fold({ a: [0, 34], b: [210, 34], move: [105, 8] }),
    },
    {
      text: '再向下对折一次至 6.8 cm 处，叠出四层厚重平头。',
      do: (m) => m.fold({ a: [0, 68], b: [210, 68], move: [105, 50] }),
    },
    {
      text: '把左右上角对称斜折向内 4.5 cm，略微收圆鼻端阻力。',
      do: (m) => {
        m.fold({ a: [45, 68], b: [0, 113], move: [5, 74] });
        m.fold({ a: [165, 68], b: [210, 113], move: [205, 74] });
      },
    },
    { text: '沿中线对折（谷折），厚前缘梁收在机身内部。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。离机腹 2.2 cm 平行折下宽大机翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 22);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '沿翼尖折起 1.4 cm 小翼。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 14);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 9, extra: FoldKit.tips(90) }),
};
