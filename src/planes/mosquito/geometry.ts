import { FoldKit, type FoldDefinition } from '@/engine/fold';

const W = 148.5;
const Hh = 210;

export const geometry: FoldDefinition = {
  W,
  H: Hh,
  steps: [
    { text: '把 A4 纸裁成一半（A5，14.85 × 21 cm）。纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '两条斜边再次折向中线，做出小巧敏捷的蚊子尖头。',
      do: (m) => FoldKit.edgesToCentre(m, [W / 2, 0], [0, W / 2], [W, W / 2]),
    },
    { text: '沿中线对折（谷折）。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。从机头尖斜折到机尾离机腹 2.2 cm 处；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(W / 2, 0), m.pt(W / 2 + 22, Hh)),
    },
    {
      text: '翼尖向上折出 0.8 cm 迷你小翼。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 8);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 14, dihedral: 5, extra: FoldKit.tips(90) }),
};
