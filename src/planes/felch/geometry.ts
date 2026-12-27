import { FoldKit, type FoldDefinition } from '@/engine/fold';

const W = 215.9;
const Hh = 279.4;

export const geometry: FoldDefinition = {
  W,
  H: Hh,
  steps: [
    { text: '使用美标 Letter 纸（或 A4 裁短 1.8 cm）。纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '两侧斜边向中线合折，形成极窄的矛形机翼。',
      do: (m) => FoldKit.edgesToCentre(m, [W / 2, 0], [0, W / 2], [W, W / 2]),
    },
    {
      text: '把尖头向下折 5.2 cm，让前段重心更集中。',
      do: (m) => m.fold({ a: [0, 52], b: [W, 52], move: m.pt(W / 2, 0) }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。从机头前缘出发，到机尾离机腹 2.4 cm 处折下机翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(W / 2 - 5, 52), m.pt(W / 2 - 24, Hh)),
    },
  ],
  pose: FoldKit.flyPose({ keel: 14, dihedral: 4 }),
};
