import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    {
      text: '把上边向下折 2.4 cm。',
      do: (m) => m.fold({ a: [0, 24], b: [210, 24], move: [105, 6] }),
    },
    {
      text: '向下连续卷折 3 次，折出紧凑的鹰翼前缘大梁。',
      note: '折痕距原顶边：5.0、7.8、10.8 cm。',
      do: (m) => {
        const ys = [50, 78, 108];
        ys.forEach((y, i) => m.fold({ a: [0, y], b: [210, y], move: [105, y - 5], arrow: i === 0 }));
      },
    },
    {
      text: '把前缘两角向内小幅折入，削出流线鹰头轮廓。',
      do: (m) => {
        m.fold({ a: [48, 108], b: [0, 156], move: [5, 114] });
        m.fold({ a: [162, 108], b: [210, 156], move: [205, 114] });
      },
    },
    { text: '沿中线对折（谷折），前梁收在机身内侧。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。平行于机腹、离机腹 2.1 cm 折下展弦比均衡的大翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 21);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '沿翼尖折起 1.5 cm 鹰梢小翼。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 15);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 11, dihedral: 8, extra: FoldKit.tips(90) }),
};
