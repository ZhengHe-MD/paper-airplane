import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    {
      text: '把上边向下折 4.5 cm，再连续向下对折两次（距原顶边 9.0、11.2 cm），叠出装甲般厚重的平头。',
      do: (m) => {
        m.fold({ a: [0, 45], b: [210, 45], move: [105, 10] });
        m.fold({ a: [0, 90], b: [210, 90], move: [105, 60], arrow: false });
        m.fold({ a: [0, 112], b: [210, 112], move: [105, 98], arrow: false });
      },
    },
    { text: '沿中线对折（谷折），所有配重厚层藏进结实机身。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。平行于机腹、离机腹 2.2 cm 折下厚实平直高升力主翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 22);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '两侧翼尖向下折出 2.2 cm 宽端板垂尾，贴合 A-10 强壮粗犷的气质。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 22);
        FoldKit.winglets(m, a, b, out, false);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 9, extra: FoldKit.tips(90) }),
};
