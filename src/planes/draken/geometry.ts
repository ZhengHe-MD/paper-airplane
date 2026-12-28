import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线，做出第一段 45° 外翼后掠角。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '再把上段左右边缘向内折出一道大后掠内翼（折线至距顶边 16.5 cm），形成萨博 35 标志性双三角翼！',
      do: (m) => {
        m.fold({ a: [105, 0], b: [42, 165], move: [20, 85] });
        m.fold({ a: [105, 0], b: [168, 165], move: [190, 85] });
      },
    },
    {
      text: '前端向后折 6.0 cm 压实机鼻重心。',
      do: (m) => m.fold({ a: [0, 60], b: [210, 60], move: m.pt(105, 0) }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。离机腹 1.8 cm 平行折下双三角主翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 18);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '后缘轻翘 10° 作为双三角翼升降副翼。',
      do: (m) => FoldKit.elevators(m, [14, 297], [86, 297], 11, 10),
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 6, extra: FoldKit.elev(10) }),
};
