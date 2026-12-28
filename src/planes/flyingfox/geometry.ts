import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 210,
  steps: [
    { text: '用 21 cm 正方形纸，纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把顶角向下折至距顶边 8.6 cm，留出宽展的狐蝠翼身。',
      do: (m) => m.fold({ a: [0, 86], b: [210, 86], move: m.pt(105, 0) }),
    },
    {
      text: '将左右外侧上角折向中线，收紧机头并自然形成翼缘折角。',
      do: (m) => {
        m.fold({ a: [105, 86], b: [0, 191], move: [5, 92] });
        m.fold({ a: [105, 86], b: [210, 191], move: [205, 92] });
      },
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。平行于机腹、离机腹 1.5 cm 折下宽阔蝠翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 15);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '翼尖向下微折 1.4 cm，模仿狐蝠翼梢下垂弧度。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 14);
        FoldKit.winglets(m, a, b, out, false);
      },
    },
    {
      text: '后缘轻轻上翘 12° 以获得缓慢飘浮配平。',
      do: (m) => FoldKit.elevators(m, [18, 210], [88, 210], 10, 12),
    },
  ],
  pose: FoldKit.flyPose({ keel: 14, dihedral: 11, extra: FoldKit.tips(105).concat(FoldKit.elev(12)) }),
};
