import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把尖角向下折至距顶边 11.8 cm，模拟大油箱重机头。',
      do: (m) => m.fold({ a: [0, 118], b: [210, 118], move: m.pt(105, 0) }),
    },
    {
      text: '把平头顶部再向下折 1.8 cm 压紧耐力巡航机头。',
      do: (m) => m.fold({ a: [0, 136], b: [210, 136], move: [105, 124] }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。离机腹 2.6 cm 折下高翼单翼式长航程机翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 26);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '沿翼尖折起 1.3 cm 小翼。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 13);
        FoldKit.winglets(m, a, b, out);
      },
    },
    {
      text: '后缘微翘 10° 稳定跨大西洋式长直巡航。',
      do: (m) => FoldKit.elevators(m, [16, 297], [78, 297], 11, 10),
    },
  ],
  pose: FoldKit.flyPose({ keel: 11, dihedral: 9, extra: FoldKit.tips(90).concat(FoldKit.elev(10)) }),
};
