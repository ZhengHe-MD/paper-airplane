import { FoldKit, H, type FoldDefinition } from '@/engine/fold';

const oc = H.oc;

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '沿中线山折后展开。', do: (m) => FoldKit.centreCrease(m, 'mountain') },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把上半部向下折，折线距顶边 13.0 cm。',
      do: (m) => m.fold({ a: [0, 130], b: [210, 130], move: m.pt(105, 0) }),
    },
    {
      text: '左右上角折向中线，露出底部锁扣小三角。',
      do: (m) => {
        m.fold({ a: [105, 130], b: [0, 235], move: [5, 134] });
        m.fold({ a: [105, 130], b: [210, 235], move: [205, 134] });
      },
    },
    {
      text: '把底部露出的锁扣小三角向上折紧，压实座舱锁层。',
      zoom: 2.2,
      do: (m) =>
        m.fold({
          a: [60, 235],
          b: [150, 235],
          move: m.pt(105, 0),
          only: (f) => oc(f)[1] < 130,
        }),
    },
    {
      text: '把机头前端向下折 1.6 cm，压出木星号特有的厚实舱头。',
      zoom: 1.8,
      do: (m) => m.fold({ a: [0, 146], b: [210, 146], move: m.pt(105, 130) }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。从机头离腹 1.6 cm 到机尾离腹 2.4 cm 折下微掠机翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(121, 146), m.pt(129, 297)),
    },
    {
      text: '沿翼尖折起 1.5 cm 宽小翼。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 15);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 8, extra: FoldKit.tips(90) }),
};
