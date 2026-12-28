import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '两条斜边折向中线。',
      do: (m) => FoldKit.edgesToCentre(m, [105, 0], [0, 105], [210, 105]),
    },
    {
      text: '把尖角向下折至距顶边 6.6 cm，压出火箭机重鼻。',
      do: (m) => m.fold({ a: [0, 66], b: [210, 66], move: m.pt(105, 0) }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。离机腹 3.0 cm 折下极短粗的高超音速火箭机短翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 30);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '翼尖向下微折 0.9 cm 模拟 X-15 楔形下安定面。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 9);
        FoldKit.winglets(m, a, b, out, false);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 9, dihedral: 3, extra: FoldKit.tips(90) }),
};
