import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 182,
  H: 257,
  steps: [
    { text: '取标准 JIS B5 笔记本纸（18.2 × 25.7 cm），纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把上半部向下折至距顶边 10.6 cm。',
      do: (m) => m.fold({ a: [0, 106], b: [182, 106], move: m.pt(91, 0) }),
    },
    {
      text: '把平头顶部再向下折 1.8 cm，叠出厚实耐摔前缘。',
      do: (m) => m.fold({ a: [0, 124], b: [182, 124], move: [91, 112] }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。离机腹 1.7 cm 平行折下宽大 B5 教室滑翔翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 17);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '翼尖折起 1.2 cm 小翼。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 12);
        FoldKit.winglets(m, a, b, out);
      },
    },
    {
      text: '后缘轻翘 10° 适合教室与走廊慢速平飞。',
      do: (m) => FoldKit.elevators(m, [14, 257], [74, 257], 10, 10),
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 9, extra: FoldKit.tips(90).concat(FoldKit.elev(10)) }),
};
