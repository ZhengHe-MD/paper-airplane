import { FoldKit, H, type FoldDefinition } from '@/engine/fold';

const oc = H.oc;

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把三角机头向下折，折线距顶边 12.2 cm。',
      do: (m) => m.fold({ a: [0, 122], b: [210, 122], move: m.pt(105, 0) }),
    },
    {
      text: '上方两角折向中线，下面露出小三角锁片。',
      do: (m) => {
        m.fold({ a: [105, 122], b: [0, 227], move: [5, 126] });
        m.fold({ a: [105, 122], b: [210, 227], move: [205, 126] });
      },
    },
    {
      text: '把小三角向上翻折锁紧两翼。',
      zoom: 2.2,
      do: (m) =>
        m.fold({
          a: [60, 227],
          b: [150, 227],
          move: m.pt(105, 0),
          only: (f) => oc(f)[1] < 122,
        }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。折下星际战机主翼：机头离机腹 1.5 cm，机尾离机腹 2.5 cm；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(90, 122), m.pt(80, 297)),
    },
    {
      text: '在翼尖折起 2.4 cm 宽的六边形感立体外翼端板，增强耐撞性与科幻轮廓。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 24);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 16, dihedral: 5, extra: FoldKit.tips(70) }),
};
