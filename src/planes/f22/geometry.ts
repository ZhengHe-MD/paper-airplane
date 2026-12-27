import { FoldKit, H, type FoldDefinition } from '@/engine/fold';

const oc = H.oc;

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把尖头向下折，折线距顶边 11.6 cm。',
      do: (m) => m.fold({ a: [0, 116], b: [210, 116], move: m.pt(105, 0) }),
    },
    {
      text: '新的左右上角向中线合折，下方露出小锁片。',
      do: (m) => {
        m.fold({ a: [105, 116], b: [0, 221], move: [5, 120] });
        m.fold({ a: [105, 116], b: [210, 221], move: [205, 120] });
      },
    },
    {
      text: '把下方小三角向上折起，锁死前缘菱形机身。',
      zoom: 2.2,
      do: (m) =>
        m.fold({
          a: [60, 221],
          b: [150, 221],
          move: m.pt(105, 0),
          only: (f) => oc(f)[1] < 116,
        }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。折下菱形隐身主翼：机头处离机腹 1.2 cm，机尾处 2.4 cm；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(93, 116), m.pt(81, 297)),
    },
    {
      text: '两侧翼尖折出 2.0 cm 宽、明显外倾约 65° 的外斜双垂尾，致敬 F-22 隐身尾翼。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 20);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 4, extra: FoldKit.tips(115) }),
};
