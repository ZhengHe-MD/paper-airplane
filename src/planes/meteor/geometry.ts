import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把上半部向下折至距顶边 12.2 cm。',
      do: (m) => m.fold({ a: [0, 122], b: [210, 122], move: m.pt(105, 0) }),
    },
    {
      text: '再把顶部厚层向下折 2.6 cm，打造流星般的重配重头。',
      do: (m) => m.fold({ a: [0, 148], b: [210, 148], move: [105, 130] }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。离机腹 2.4 cm 平行折下紧凑高速短翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 24);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '后缘轻翘 10° 使俯冲加速后自动平顺拉平！',
      do: (m) => FoldKit.elevators(m, [14, 297], [80, 297], 11, 10),
    },
  ],
  pose: FoldKit.flyPose({ keel: 11, dihedral: 6, extra: FoldKit.elev(10) }),
};
