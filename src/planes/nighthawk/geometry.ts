import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 210,
  steps: [
    { text: '取 21 cm 正方形折纸，纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线，做出 F-117 标志性的锐利多面体前缘。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把尖角向下折至距顶边 8.2 cm。',
      do: (m) => m.fold({ a: [0, 82], b: [210, 82], move: m.pt(105, 0) }),
    },
    {
      text: '把左右上角对称折向中线，在翼面刻出隐身钻石折面。',
      do: (m) => {
        m.fold({ a: [105, 82], b: [0, 187], move: [5, 88] });
        m.fold({ a: [105, 82], b: [210, 187], move: [205, 88] });
      },
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。离机腹 1.3 cm 平行折下棱角菱形隐身翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 13);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '后缘上翘 11° 作为多面体无平尾隐身机的俯仰配平。',
      do: (m) => FoldKit.elevators(m, [14, 210], [90, 210], 10, 11),
    },
  ],
  pose: FoldKit.flyPose({ keel: 18, dihedral: 7, extra: FoldKit.elev(11) }),
};
