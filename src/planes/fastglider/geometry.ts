import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把尖角向下折至距顶边 10.2 cm，保留较长机身。',
      do: (m) => m.fold({ a: [0, 102], b: [210, 102], move: m.pt(105, 0) }),
    },
    {
      text: '把新平头再向下折 2.2 cm，压实前缘配重。',
      do: (m) => m.fold({ a: [0, 124], b: [210, 124], move: [105, 108] }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。机头离腹 1.2 cm、机尾离腹 2.4 cm 折下低阻快滑翔翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(117, 124), m.pt(129, 297)),
    },
    {
      text: '沿翼尖折起 1.2 cm 竖直小翼。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 12);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 6, extra: FoldKit.tips(90) }),
};
