import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '两条斜边再次折向中线。',
      do: (m) => FoldKit.edgesToCentre(m, [105, 0], [0, 105], [210, 105]),
    },
    { text: '沿中线对折（谷折），翼片包在里面。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。把机翼向下折，让机翼的上边（前缘）正好贴齐机腹；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(105, 0), m.pt(164.08, 297)),
    },
  ],
  pose: FoldKit.flyPose({ keel: 18, dihedral: 6 }),
};
