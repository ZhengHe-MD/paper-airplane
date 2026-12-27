import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '两条斜边折向中线。',
      do: (m) => FoldKit.edgesToCentre(m, [105, 0], [0, 105], [210, 105]),
    },
    {
      text: '沿中线向后对折（山折），把厚折边翻在机身外侧，做出细剑般的凌厉剑脊。',
      do: (m) => FoldKit.halve(m),
    },
    {
      text: '转成侧视。从机头尖斜折到机尾离机腹 2.0 cm 处，造出极狭长高速机翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(105, 0), m.pt(85, 297)),
    },
  ],
  pose: FoldKit.flyPose({ keel: 10, dihedral: 4 }),
};
