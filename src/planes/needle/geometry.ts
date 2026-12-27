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
      text: '把新形成的两条更细斜边第三次折向中线，做出极细的针状机头。',
      do: (m) => FoldKit.edgesToCentre(m, [105, 0], [0, 253.49], [210, 253.49]),
    },
    { text: '沿中线对折（谷折），所有纸层锁进细长机身。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。从机头尖斜着折下窄机翼，到机尾离机腹 2.5 cm；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(105, 0), m.pt(130, 297)),
    },
  ],
  pose: FoldKit.flyPose({ keel: 10, dihedral: 4 }),
};
