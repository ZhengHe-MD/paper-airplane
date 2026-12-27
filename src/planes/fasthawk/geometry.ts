import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把机头尖向下折 9 cm，让两侧外角贴近侧边。',
      do: (m) => m.fold({ a: [0, 90], b: [210, 90], move: m.pt(105, 0) }),
    },
    {
      text: '新的上方两角再折向中线，做出尖锐的鹰喙前缘。',
      do: (m) => {
        m.fold({ a: [105, 90], b: [0, 195], move: [5, 95] });
        m.fold({ a: [105, 90], b: [210, 195], move: [205, 95] });
      },
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。折下机翼：机头处离机腹 1.2 cm，机尾处离机腹 2.5 cm；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(93, 90), m.pt(80, 297)),
    },
    {
      text: '翼尖折出 1.5 cm 宽的竖直小翼。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 15);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 14, dihedral: 6, extra: FoldKit.tips(90) }),
};
