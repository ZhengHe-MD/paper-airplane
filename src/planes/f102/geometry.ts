import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '两条斜边再折向中线，做出尖锐的超音速三角箭机头。',
      do: (m) => FoldKit.edgesToCentre(m, [105, 0], [0, 105], [210, 105]),
    },
    {
      text: '把尖角向下折 7.6 cm，再把前缘压平增重。',
      do: (m) => m.fold({ a: [0, 76], b: [210, 76], move: m.pt(105, 0) }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。机头离腹 1.2 cm、机尾离腹 2.4 cm 折下三角翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(117, 76), m.pt(129, 297)),
    },
    {
      text: '翼尖向上折起 1.3 cm 垂直端板，模拟三角翼翼梢稳流片。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 13);
        FoldKit.winglets(m, a, b, out);
      },
    },
    {
      text: '后缘轻翘 8° 模拟三角翼升降副翼（Elevon）。',
      do: (m) => FoldKit.elevators(m, [14, 297], [80, 297], 10, 8),
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 5, extra: FoldKit.tips(90).concat(FoldKit.elev(8)) }),
};
