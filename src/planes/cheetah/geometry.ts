import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '两条斜边再次折向中线，收出极窄的高速细长前缘。',
      do: (m) => FoldKit.edgesToCentre(m, [105, 0], [0, 105], [210, 105]),
    },
    {
      text: '把最尖的机头向下折 6.8 cm，集中重心并防止全力投掷时折弯。',
      do: (m) => m.fold({ a: [0, 68], b: [210, 68], move: m.pt(105, 0) }),
    },
    { text: '沿中线对折（谷折），把前缘多层配重包进机身内部。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。折下机翼：机头处离机腹 1.2 cm，机尾处离机腹 3.2 cm；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(117, 68), m.pt(137, 297)),
    },
    {
      text: '沿机翼外缘折出 1.0 cm 窄小翼，抑制高速偏航。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 10);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 10, dihedral: 6, extra: FoldKit.tips(85) }),
};
