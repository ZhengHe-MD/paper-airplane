import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    {
      text: '上边对齐左边，折出对角线后展开。',
      do: (m) => m.crease({ a: [0, 0], b: [210, 210], move: [210, 0] }),
    },
    {
      text: '上边对齐右边，折出另一条对角线后展开。两条折痕交于中线上。',
      do: (m) => m.crease({ a: [210, 0], b: [0, 210], move: [0, 0] }),
    },
    {
      text: '把左边对齐到右侧那条对角折痕上折好。',
      do: (m) => m.fold({ a: [0, 210], b: [86.98, 0], move: [0, 0] }),
    },
    {
      text: '把右边对齐到左侧那条对角折痕上，压在上一片之上。两片的折边在中线上交叉。',
      do: (m) => m.fold({ a: [210, 210], b: [123.02, 0], move: [210, 0] }),
    },
    {
      text: '沿交叉点所在的水平线，把上半部分整个向下折。',
      do: (m) => m.fold({ a: [0, 105], b: [210, 105], move: [105, 60] }),
    },
    {
      text: '沿第 1、2 步的对角折痕，把两个上角折下来，在中线相遇，机头变成 90° 尖角。',
      do: (m) => {
        m.fold({ a: [105, 105], b: [0, 210], move: [45, 107] });
        m.fold({ a: [105, 105], b: [210, 210], move: [165, 107] });
      },
    },
    { text: '沿中线向后对折（山折），所有翼片留在机身外侧。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。折下机翼：往下折到机翼外缘正好穿过机身后下角为止；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      note: '机翼折线在机头处几乎贴着机腹，到机尾约 5.6 cm 高。',
      do: (m) => FoldKit.wings(m, m.pt(100.51, 109.49), m.pt(48.45, 297)),
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 9 }),
};
