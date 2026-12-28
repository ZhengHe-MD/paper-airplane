import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 210,
  steps: [
    { text: '取 21 cm 正方形折纸，纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把尖角向下折至距顶边 7.8 cm，留出雅致宽肩。',
      do: (m) => m.fold({ a: [0, 78], b: [210, 78], move: m.pt(105, 0) }),
    },
    {
      text: '把新的平顶再次向下轻折 1.8 cm，平衡前后力矩。',
      do: (m) => m.fold({ a: [0, 96], b: [210, 96], move: [105, 84] }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。平行于机腹、离机腹 1.8 cm 折下均衡方纸大翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 18);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '翼尖轻折 1.1 cm 小翼，保持轻飘姿态不左右摇晃。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 11);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 10, extra: FoldKit.tips(90) }),
};
