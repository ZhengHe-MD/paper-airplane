import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '两条斜边折向中线，做出梅塞施密特细长流线机头。',
      do: (m) => FoldKit.edgesToCentre(m, [105, 0], [0, 105], [210, 105]),
    },
    {
      text: '尖角向后折 8.4 cm，配平前机身重心。',
      do: (m) => m.fold({ a: [0, 84], b: [210, 84], move: m.pt(105, 0) }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。机头离腹 1.5 cm 到机尾离腹 2.3 cm 折下温和后掠喷气翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(120, 84), m.pt(128, 297)),
    },
    {
      text: '翼尖向下微折 1.1 cm 模拟翼下双发吊舱稳流效果。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 11);
        FoldKit.winglets(m, a, b, out, false);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 8, extra: FoldKit.tips(95) }),
};
