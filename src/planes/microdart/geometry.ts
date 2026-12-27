import { FoldKit, type FoldDefinition } from '@/engine/fold';

const W = 105;
const Hh = 148.5;

export const geometry: FoldDefinition = {
  W,
  H: Hh,
  steps: [
    { text: '取四分之一张 A4 纸（A6，10.5 × 14.85 cm，名片/手账大小）。纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把机头尖向下折 4.2 cm 配重。',
      do: (m) => m.fold({ a: [0, 42], b: [W, 42], move: m.pt(W / 2, 0) }),
    },
    {
      text: '新的左右上角再折向中线，做出巴掌大的迷你精悍机头。',
      do: (m) => {
        m.fold({ a: [W / 2, 42], b: [0, 42 + W / 2], move: [3, 45] });
        m.fold({ a: [W / 2, 42], b: [W, 42 + W / 2], move: [W - 3, 45] });
      },
    },
    { text: '沿中线对折（谷折）。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。平行于机腹、离机腹 1.1 cm 折下迷你机翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 11);
        FoldKit.wings(m, p, q);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 14, dihedral: 7 }),
};
