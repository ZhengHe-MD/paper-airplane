import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把三角机头向下折 10.5 cm。',
      do: (m) => m.fold({ a: [0, 105], b: [210, 105], move: m.pt(105, 0) }),
    },
    {
      text: '新的左右上角向中线合折，做出燕子般流畅对称的前缘。',
      do: (m) => {
        m.fold({ a: [105, 105], b: [0, 210], move: [5, 110] });
        m.fold({ a: [105, 105], b: [210, 210], move: [205, 110] });
      },
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。平行于机腹、离机腹 1.8 cm 折下后掠燕翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 18);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '两侧翼尖向上折起 1.2 cm 小翼。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 12);
        FoldKit.winglets(m, a, b, out);
      },
    },
    {
      text: '两侧机翼后缘轻轻向上折起 22° 升降舵，让它能做出灵巧的燕式拉起。',
      do: (m) => FoldKit.elevators(m, [12, 297], [87, 297], 11, 22),
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 7, extra: FoldKit.tips(80).concat(FoldKit.elev(22)) }),
};
