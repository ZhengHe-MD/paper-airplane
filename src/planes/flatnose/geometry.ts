import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把尖头沿三角底边向下对折，形成一道平平的方形机头。',
      do: (m) => m.fold({ a: [0, 105], b: [210, 105], move: m.pt(105, 0) }),
    },
    {
      text: '把左右两个上角斜折向中线，折线从顶边离中线约 1.8 cm 处出发，保留标志性的平头宽度。',
      do: (m) => {
        m.fold({ a: [87, 105], b: [0, 192], move: [5, 110] });
        m.fold({ a: [123, 105], b: [210, 192], move: [205, 110] });
      },
    },
    { text: '沿中线对折（谷折），把平头和折片包进机身里面。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。平行于机腹、离机腹约 2.4 cm 折下宽大机翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 24);
        FoldKit.wings(m, p, q);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 14, dihedral: 6 }),
};
