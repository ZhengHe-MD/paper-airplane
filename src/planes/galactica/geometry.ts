import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    {
      text: '把上边向下折 5.2 cm，做出宽厚科幻战机进气道机鼻。',
      do: (m) => m.fold({ a: [0, 52], b: [210, 52], move: [105, 12] }),
    },
    {
      text: '两个上角各留 1.6 cm 平顶后斜折向中线。',
      do: (m) => {
        m.fold({ a: [89, 52], b: [0, 141], move: [5, 58] });
        m.fold({ a: [121, 52], b: [210, 141], move: [205, 58] });
      },
    },
    {
      text: '把顶部平头再向下折 3.6 cm，压实多层前缘。',
      do: (m) => m.fold({ a: [0, 88], b: [210, 88], move: [105, 62] }),
    },
    { text: '沿中线对折（谷折），形成结实的中央机身。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。平行于机腹、离机腹 2.0 cm 折下截击机主翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 20);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '两侧翼尖向上折出 1.8 cm 高翼梢稳定鳍。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 18);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 14, dihedral: 6, extra: FoldKit.tips(90) }),
};
