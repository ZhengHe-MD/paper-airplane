import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把尖头向下折 9.0 cm。',
      do: (m) => m.fold({ a: [0, 90], b: [210, 90], move: m.pt(105, 0) }),
    },
    {
      text: '新的左右上角再折向中线，做出对称流线型旋涡机身。',
      do: (m) => {
        m.fold({ a: [105, 90], b: [0, 195], move: [5, 95] });
        m.fold({ a: [105, 90], b: [210, 195], move: [205, 95] });
      },
    },
    { text: '沿中线对折（谷折）。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。平行于机腹、离机腹 2.0 cm 折下机翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 20);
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
      text: '后缘不对称上翘：一侧翘 40°、另一侧翘 10°，让飞机以陡峭盘旋轨迹钻出螺旋漩涡。',
      do: (m) => FoldKit.elevators(m, [198, 297], [125, 297], 12, 40, 10),
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 7, extra: FoldKit.tips(90).concat(FoldKit.elev(40, 10)) }),
};
