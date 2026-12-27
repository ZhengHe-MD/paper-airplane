import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把机头尖向下折，折线距顶边 10.0 cm。',
      do: (m) => m.fold({ a: [0, 100], b: [210, 100], move: m.pt(105, 0) }),
    },
    {
      text: '两个上角各留 1.5 cm 平边后斜折向中线，做出喷火战机圆润的机头与优雅翼根。',
      do: (m) => {
        m.fold({ a: [90, 100], b: [0, 190], move: [5, 105] });
        m.fold({ a: [120, 100], b: [210, 190], move: [205, 105] });
      },
    },
    { text: '沿中线对折（谷折），机头厚层藏进流线机腹。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。平行于机腹、离机腹 1.9 cm 折下饱满机翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 19);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '两侧翼尖外缘 1.8 cm 轻折 50° 上翘，呈现柔和椭圆感翼尖。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 18);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 8, extra: FoldKit.tips(130) }),
};
