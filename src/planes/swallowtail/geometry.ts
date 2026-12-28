import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 210,
  steps: [
    { text: '取 21 cm 正方形折纸，纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '尖角向下折至距顶边 7.0 cm。',
      do: (m) => m.fold({ a: [0, 70], b: [210, 70], move: m.pt(105, 0) }),
    },
    {
      text: '左右上角向内折出优美蝶翼肩角。',
      do: (m) => {
        m.fold({ a: [76, 70], b: [0, 146], move: [5, 76] });
        m.fold({ a: [134, 70], b: [210, 146], move: [205, 76] });
      },
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。离机腹 1.4 cm 折下高上反蝶翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 14);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '后缘上翘 15° 造就翩翩起舞的慢飞韵律。',
      do: (m) => FoldKit.elevators(m, [16, 210], [90, 210], 11, 15),
    },
  ],
  pose: FoldKit.flyPose({ keel: 14, dihedral: 17, extra: FoldKit.elev(15) }),
};
