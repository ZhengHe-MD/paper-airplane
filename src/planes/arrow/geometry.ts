import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '翻面。再次把两条斜边折向中线，把机头配重压在背面。',
      view: [['turn', 'v']],
      do: (m) => FoldKit.edgesToCentre(m, [105, 0], [210, 105], [0, 105]),
    },
    { text: '沿中线对折（谷折），形成紧致修长的箭杆机身。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。从机头尖出发，一直折到机尾离机腹 2.4 cm 处；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(105, 0), m.pt(81, 297)),
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 4 }),
};
