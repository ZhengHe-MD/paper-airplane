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
    {
      text: '把尖头向下折到底边。',
      do: (m) => m.fold({ a: [0, 148.5], b: [210, 148.5], move: m.pt(105, 0), name: 'n1' }),
    },
    {
      text: '再把尖角往上折回，让它伸出上边约 5.9 cm。',
      do: (m) =>
        m.fold({
          a: [0, 193.5],
          b: [210, 193.5],
          move: m.pt(105, 0),
          only: FoldKit.movedBy('n1'),
          name: 'n2',
        }),
    },
    {
      text: '最后把尖角向下折，尖端碰到上一步的折边：机头叠成一块三层厚的小方块。',
      zoom: 1.4,
      do: (m) =>
        m.fold({
          a: [0, 141.75],
          b: [210, 141.75],
          move: m.pt(105, 0),
          only: FoldKit.movedBy('n2'),
        }),
    },
    { text: '沿中线对折（谷折），机头的层包在里面。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。按图示斜线折下机翼（机头处约 3.5 cm、机尾约 5.9 cm 高）；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(140.3, 148.5), m.pt(164.0, 297)),
    },
  ],
  pose: FoldKit.flyPose({ keel: 14, dihedral: 5 }),
};
