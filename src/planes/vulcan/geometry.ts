import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把上半部向下折至距顶边 12.6 cm，收出火神轰炸机浑厚宽阔的前身。',
      do: (m) => m.fold({ a: [0, 126], b: [210, 126], move: m.pt(105, 0) }),
    },
    {
      text: '把左右外角略微斜折入内，修出优雅的弧形大三角翼肩。',
      do: (m) => {
        m.fold({ a: [72, 126], b: [0, 198], move: [6, 134] });
        m.fold({ a: [138, 126], b: [210, 198], move: [204, 134] });
      },
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。离机腹 1.5 cm 折下巨大无尾三角轰炸机翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 15);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '后缘上翘 11° 维持宏伟低速滑翔。',
      do: (m) => FoldKit.elevators(m, [14, 297], [88, 297], 12, 11),
    },
  ],
  pose: FoldKit.flyPose({ keel: 15, dihedral: 8, extra: FoldKit.elev(11) }),
};
