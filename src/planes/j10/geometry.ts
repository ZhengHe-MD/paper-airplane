import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把尖角向下折至距顶边 9.6 cm。',
      do: (m) => m.fold({ a: [0, 96], b: [210, 96], move: m.pt(105, 0) }),
    },
    {
      text: '左右上角再折向中线，折出紧凑的三角翼边条。',
      do: (m) => {
        m.fold({ a: [105, 96], b: [0, 201], move: [5, 100] });
        m.fold({ a: [105, 96], b: [210, 201], move: [205, 100] });
      },
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。离机腹 2.2 cm 平行折下高机动大三角翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 22);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '后缘上翘 12° 赋予敏捷拉升与盘旋特性。',
      do: (m) => FoldKit.elevators(m, [14, 297], [82, 297], 11, 12),
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 7, extra: FoldKit.elev(12) }),
};
