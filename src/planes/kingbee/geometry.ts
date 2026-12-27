import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把上半部分大幅向下折，折线距顶边 14.2 cm，压成短小精悍的蜂身。',
      do: (m) => m.fold({ a: [0, 142], b: [210, 142], move: m.pt(105, 0) }),
    },
    {
      text: '再把上边两个角折向中线，做出结实圆短的蜂头。',
      do: (m) => {
        m.fold({ a: [105, 142], b: [0, 247], move: [5, 146] });
        m.fold({ a: [105, 142], b: [210, 247], move: [205, 146] });
      },
    },
    { text: '沿中线对折（谷折）。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。平行于机腹、离机腹 1.8 cm 折下宽短机翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 18);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '机翼后缘向上折起 28° 高仰角尾舵，投出后会猛地跃起画弧。',
      do: (m) => FoldKit.elevators(m, [210, 297], [123, 297], 13, 28),
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 8, extra: FoldKit.elev(28) }),
};
