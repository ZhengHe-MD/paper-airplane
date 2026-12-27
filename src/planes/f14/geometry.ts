import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '两条斜边向中线合折，做出大后掠角的“雄猫”高速掠翼形态。',
      do: (m) => FoldKit.edgesToCentre(m, [105, 0], [0, 105], [210, 105]),
    },
    {
      text: '把机头向下折 7.4 cm，为双发重型舰载机机身配重。',
      do: (m) => m.fold({ a: [0, 74], b: [210, 74], move: m.pt(105, 0) }),
    },
    { text: '沿中线对折（谷折），机头厚层藏进宽厚机腹。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。平行于机腹、离机腹 2.0 cm 折下后掠主翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 20);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '两侧翼尖向外斜折 1.6 cm 宽、微外倾 75° 的双垂尾。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 16);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 14, dihedral: 4, extra: FoldKit.tips(105) }),
};
