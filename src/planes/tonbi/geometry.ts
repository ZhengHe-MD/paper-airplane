import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把三角机头向下折，折线距顶边 12.2 cm。',
      do: (m) => m.fold({ a: [0, 122], b: [210, 122], move: m.pt(105, 0) }),
    },
    {
      text: '上方两角折向中线，留出宽厚的鸟头前缘。',
      do: (m) => {
        m.fold({ a: [105, 122], b: [0, 227], move: [5, 126] });
        m.fold({ a: [105, 122], b: [210, 227], move: [205, 126] });
      },
    },
    { text: '沿中线对折（谷折），机头配重收入内部。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。平行于机腹、离机腹 1.8 cm 折下宽翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 18);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '翼尖外侧 2.2 cm 轻轻向上折出约 35° 的鸢翼翘梢，增加盘旋稳定性。',
      do: (m) => FoldKit.winglets(m, m.pt(188, 297), m.pt(188, 220), m.pt(209, 275)),
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 8, extra: FoldKit.tips(145) }),
};
