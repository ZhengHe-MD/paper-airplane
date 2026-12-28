import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把上半部向下折至距顶边 12.6 cm。',
      do: (m) => m.fold({ a: [0, 126], b: [210, 126], move: m.pt(105, 0) }),
    },
    {
      text: '平头前缘再向下轻折 2.0 cm，增强迎风配重。',
      do: (m) => m.fold({ a: [0, 146], b: [210, 146], move: [105, 132] }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。离机腹 1.8 cm 平行折下宽大海岸滑翔翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 18);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '翼尖向下微折 1.8 cm（展开至 125°），模仿鱼鹰招牌的 M 形弯折海鸥翼！',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 18);
        FoldKit.winglets(m, a, b, out, false);
      },
    },
    {
      text: '后缘轻翘 10° 稳定海风缓速滑翔。',
      do: (m) => FoldKit.elevators(m, [20, 297], [86, 297], 11, 10),
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 13, extra: FoldKit.tips(125).concat(FoldKit.elev(10)) }),
};
