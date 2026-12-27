import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '两条斜边再折向中线，做出修长低阻箭身。',
      do: (m) => FoldKit.edgesToCentre(m, [105, 0], [0, 105], [210, 105]),
    },
    {
      text: '将整个尖头向下折，折线距原顶边 9.0 cm，使重心大幅前移。',
      do: (m) => m.fold({ a: [0, 90], b: [210, 90], move: m.pt(105, 0) }),
    },
    {
      text: '新的左右上角向中线合折（顶部各留 1.0 cm），收出流线加强鼻尖。',
      do: (m) => {
        m.fold({ a: [95, 90], b: [0, 185], move: [5, 95] });
        m.fold({ a: [115, 90], b: [210, 185], move: [205, 95] });
      },
    },
    { text: '沿中线对折（谷折），将前部多层纸严密包裹在机腹里。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。折下机翼：机头处离机腹 1.4 cm，到机尾逐渐增至 3.2 cm；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(119, 90), m.pt(137, 297)),
    },
    {
      text: '翼尖各向上折起 1.0 cm 小翼，保持高仰角抛射后的直飞航向。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 10);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 10, dihedral: 6, extra: FoldKit.tips(85) }),
};
