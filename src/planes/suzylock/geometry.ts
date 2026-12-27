import { FoldKit, H, type FoldDefinition } from '@/engine/fold';

const oc = H.oc;

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    {
      text: '上边分别对齐左右两边，折出两条对角折痕后展开。',
      do: (m) => {
        m.crease({ a: [0, 0], b: [210, 210], move: [210, 0] });
        m.crease({ a: [210, 0], b: [0, 210], move: [0, 0] });
      },
    },
    {
      text: '把左边对齐右侧对角折痕折好。',
      do: (m) => m.fold({ a: [0, 210], b: [86.98, 0], move: [0, 0] }),
    },
    {
      text: '把右边对齐左侧对角折痕折好，压在上一片之上。',
      do: (m) => m.fold({ a: [210, 210], b: [123.02, 0], move: [210, 0] }),
    },
    {
      text: '沿距顶边 11.4 cm 的水平线把上半部分向下折，比原版 Suzanne 略深，留出锁扣余量。',
      do: (m) => m.fold({ a: [0, 114], b: [210, 114], move: [105, 60] }),
    },
    {
      text: '左右两上角折向中线，下方露出一个小三角锁片。',
      do: (m) => {
        m.fold({ a: [105, 114], b: [0, 219], move: [45, 116] });
        m.fold({ a: [105, 114], b: [210, 219], move: [165, 116] });
      },
    },
    {
      text: '把露出的小三角向上翻折锁住两翼，免胶带也能在强投时不散开。',
      zoom: 2.2,
      do: (m) =>
        m.fold({
          a: [60, 219],
          b: [150, 219],
          move: [105, 224],
          only: (f) => oc(f)[1] < 114,
        }),
    },
    { text: '沿中线向后对折（山折），锁片留在机腹外侧。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。折下机翼：从机头前缘到机尾离机腹约 5.0 cm 处；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(100, 114), m.pt(55, 297)),
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 9 }),
};
