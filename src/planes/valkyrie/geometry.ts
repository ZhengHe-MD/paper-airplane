import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '两条斜边再折向中线，做出女武神超长流线前机身。',
      do: (m) => FoldKit.edgesToCentre(m, [105, 0], [0, 105], [210, 105]),
    },
    {
      text: '把机头尖向下折 4.8 cm 配重并防折。',
      do: (m) => m.fold({ a: [0, 48], b: [210, 48], move: m.pt(105, 0) }),
    },
    { text: '沿中线对折（谷折）。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。从机头前缘下方 1.2 cm 到机尾离机腹 3.0 cm 折下大三角主翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(117, 48), m.pt(135, 297)),
    },
    {
      text: '两侧翼尖向“下”折出 1.8 cm 下垂翼尖（约 65°），致敬 XB-70 高速压缩升力下垂翼梢。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 18);
        FoldKit.winglets(m, a, b, out, false);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 6, extra: FoldKit.tips(115) }),
};
