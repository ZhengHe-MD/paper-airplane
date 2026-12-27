import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把机头尖向下折 9.6 cm，把重心稳稳拉到前段。',
      do: (m) => m.fold({ a: [0, 96], b: [210, 96], move: m.pt(105, 0) }),
    },
    {
      text: '新的左右上角再折向中线，做出修长尖锐的液冷机鼻。',
      do: (m) => {
        m.fold({ a: [105, 96], b: [0, 201], move: [5, 100] });
        m.fold({ a: [105, 96], b: [210, 201], move: [205, 100] });
      },
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。折下高速梯形主翼：机头离机腹 1.4 cm，机尾离机腹 2.4 cm；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(91, 96), m.pt(81, 297)),
    },
    {
      text: '两侧翼尖向上折出 1.4 cm 小翼。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 14);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 5, extra: FoldKit.tips(90) }),
};
