import { FoldKit, H, type FoldDefinition } from '@/engine/fold';

const oc = H.oc;

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把上半部分向下折，折线距顶边 12.6 cm。',
      do: (m) => m.fold({ a: [0, 126], b: [210, 126], move: m.pt(105, 0) }),
    },
    {
      text: '新的两个上角向中线合折，下方露出小三角锁扣。',
      do: (m) => {
        m.fold({ a: [105, 126], b: [0, 231], move: [5, 130] });
        m.fold({ a: [105, 126], b: [210, 231], move: [205, 130] });
      },
    },
    {
      text: '把下方小三角向上折起，锁死两片机翼。',
      zoom: 2.2,
      do: (m) =>
        m.fold({
          a: [60, 231],
          b: [150, 231],
          move: m.pt(105, 0),
          only: (f) => oc(f)[1] < 126,
        }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。折下斜掠滑翔翼：机头离机腹 1.4 cm，机尾离机腹 3.0 cm；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(91, 126), m.pt(75, 297)),
    },
    {
      text: '两侧翼尖向上折出 1.4 cm 小翼。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 14);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 7, extra: FoldKit.tips(90) }),
};
