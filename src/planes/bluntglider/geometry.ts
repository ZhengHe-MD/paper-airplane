import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把尖头向下折 7.0 cm，做出宽厚的锤头鲨方鼻。',
      do: (m) => m.fold({ a: [0, 70], b: [210, 70], move: m.pt(105, 0) }),
    },
    {
      text: '把新平顶再向下折 3.5 cm，压紧三层前缘。',
      do: (m) => m.fold({ a: [0, 105], b: [210, 105], move: [105, 78] }),
    },
    { text: '沿中线对折（谷折），机头厚层包入宽深龙骨。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。平行于机腹、离机腹 2.8 cm 折下机翼，留出高大稳重的深龙骨；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 28);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '两侧翼尖向上折起 1.6 cm 小翼。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 16);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 7, extra: FoldKit.tips(90) }),
};
