import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把上半部向下折至距顶边 14.4 cm，几乎对折全纸以极限前移重心。',
      do: (m) => m.fold({ a: [0, 144], b: [210, 144], move: m.pt(105, 0) }),
    },
    {
      text: '把平头前缘再向下折 1.8 cm，叠出厚实抗冲击鼻梁。',
      do: (m) => m.fold({ a: [0, 162], b: [210, 162], move: [105, 150] }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。平行于机腹、离机腹 1.7 cm 折下极低翼载荷宽大滞空翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 17);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '沿翼尖折起 1.5 cm 宽稳定小翼。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 15);
        FoldKit.winglets(m, a, b, out);
      },
    },
    {
      text: '后缘上翘约 15° 作为低速高升力升降舵。',
      do: (m) => FoldKit.elevators(m, [16, 297], [86, 297], 12, 15),
    },
  ],
  pose: FoldKit.flyPose({ keel: 10, dihedral: 11, extra: FoldKit.tips(90).concat(FoldKit.elev(15)) }),
};
