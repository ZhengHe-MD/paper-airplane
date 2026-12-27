import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '两侧斜边再次折向中线，做出超音速客机的修长细鼻。',
      do: (m) => FoldKit.edgesToCentre(m, [105, 0], [0, 105], [210, 105]),
    },
    {
      text: '在距机头尖 3.2 cm 处压出一条折痕后展开，留作标志性“下垂机鼻”的铰链。',
      do: (m) => m.crease({ a: [60, 32], b: [150, 32], move: m.pt(105, 0) }),
    },
    { text: '沿中线对折（谷折）。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。沿第 4 步折痕把机头尖向下轻微内翻折，做出协和式客机起降时的下垂机鼻。',
      view: [['rotate', 90]],
      zoom: 1.8,
      do: (m) => {
        const k = m.pt(105, 32);
        const b = m.bounds();
        m.reverseFold({
          a: [k[0], b.y1 + 5],
          b: [k[0], b.y0 - 5],
          move: [b.x1 + 10, k[1] - 5],
          front: FoldKit.front(),
        });
      },
    },
    {
      text: '折下细长三角翼：机头后段离机腹 1.2 cm，到机尾离机腹 3.6 cm；背面同样。',
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(117, 32), m.pt(141, 297)),
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 4 }),
};
