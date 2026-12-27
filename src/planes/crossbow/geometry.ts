import { FoldKit, H, type FoldDefinition } from '@/engine/fold';

const oc = H.oc;

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把机头尖向下折，折线距原顶边 12.0 cm，下方留出锁片余量。',
      do: (m) => m.fold({ a: [0, 120], b: [210, 120], move: m.pt(105, 0) }),
    },
    {
      text: '两侧上角斜折向中线，留出下方露出的尖角。',
      do: (m) => {
        m.fold({ a: [105, 120], b: [0, 225], move: [5, 124] });
        m.fold({ a: [105, 120], b: [210, 225], move: [205, 124] });
      },
    },
    {
      text: '把露出的尖角向上折压住两片翼片，锁紧机头。',
      zoom: 2.2,
      do: (m) =>
        m.fold({
          a: [60, 225],
          b: [150, 225],
          move: m.pt(105, 0),
          only: (f) => oc(f)[1] < 120,
        }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。折下高速前掠感机翼：机头处离机腹 0.8 cm，机尾处 3.2 cm；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(97, 120), m.pt(73, 297)),
    },
    {
      text: '两侧翼尖折起 1.4 cm 小翼。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 14);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 6, extra: FoldKit.tips(90) }),
};
