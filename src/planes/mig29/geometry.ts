import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '翻面。两条斜边向中线合折，做出宽大的升力体边条前机身。',
      view: [['turn', 'v']],
      do: (m) => FoldKit.edgesToCentre(m, [105, 0], [210, 105], [0, 105]),
    },
    {
      text: '把机头尖向下折 7.2 cm 压实重心。',
      do: (m) => m.fold({ a: [0, 72], b: [210, 72], move: m.pt(105, 0) }),
    },
    { text: '沿中线对折（谷折），形成结实的深龙骨机身。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。平行于机腹、离机腹 2.4 cm 折下后掠主翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 24);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '两侧翼尖向上折起 2.0 cm 双垂尾。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 20);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 14, dihedral: 4, extra: FoldKit.tips(95) }),
};
