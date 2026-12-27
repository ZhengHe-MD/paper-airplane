import { FoldKit, H, type FoldDefinition } from '@/engine/fold';

const oc = H.oc;
const W = 215.9;
const Hh = 279.4;

export const geometry: FoldDefinition = {
  W,
  H: Hh,
  steps: [
    { text: '取一张美标 Letter 纸（21.59 × 27.94 cm，略宽略短于 A4）。纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把尖头向下折，折线距顶边 12.0 cm，适配 Letter 纸更宽的纸幅比例。',
      do: (m) => m.fold({ a: [0, 120], b: [W, 120], move: m.pt(W / 2, 0) }),
    },
    {
      text: '新的上方两角向中线合折，下方露出锁扣小三角。',
      do: (m) => {
        m.fold({ a: [W / 2, 120], b: [0, 120 + W / 2], move: [5, 124] });
        m.fold({ a: [W / 2, 120], b: [W, 120 + W / 2], move: [W - 5, 124] });
      },
    },
    {
      text: '把露出的小三角向上翻折锁紧两翼。',
      zoom: 2.2,
      do: (m) =>
        m.fold({
          a: [60, 120 + W / 2],
          b: [155, 120 + W / 2],
          move: m.pt(W / 2, 0),
          only: (f) => oc(f)[1] < 120,
        }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。折下美标比例宽翼：机头离机腹 1.2 cm，机尾离机腹 2.8 cm；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(W / 2 - 12, 120), m.pt(W / 2 - 28, Hh)),
    },
    {
      text: '两侧翼尖向上折起 1.2 cm 小翼。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 12);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 7, extra: FoldKit.tips(90) }),
};
