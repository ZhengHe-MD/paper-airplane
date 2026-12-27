import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '翻面。两条斜边折向中线（背面的三角一起折）。',
      view: [['turn', 'v']],
      do: (m) => FoldKit.edgesToCentre(m, [105, 0], [210, 105], [0, 105]),
    },
    {
      text: '把尖头向下折，尖端碰到两片翼片在中线相接的最下端，得到一个方方的斗牛犬鼻子。',
      do: (m) => m.fold({ a: [0, 74.25], b: [210, 74.25], move: m.pt(105, 0), name: 'snub' }),
    },
    { text: '沿中线对折（谷折），机头的层包在里面。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。从机鼻顶角开始，平行于机腹折下机翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 30.76);
        FoldKit.wings(m, p, q);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 14, dihedral: 3 }),
};
