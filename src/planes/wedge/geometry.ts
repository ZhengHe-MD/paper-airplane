import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把三角机头向下折 9.5 cm，保留短阔楔形轮廓。',
      do: (m) => m.fold({ a: [0, 95], b: [210, 95], move: m.pt(105, 0) }),
    },
    { text: '沿中线对折（谷折），把三角配重包在机身里面。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。离机腹 2.4 cm 平行折下宽大楔形主翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 24);
        FoldKit.wings(m, p, q);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 16, dihedral: 8 }),
};
