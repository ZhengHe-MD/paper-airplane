import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 148,
  steps: [
    { text: '横放 A5 纸（半张 A4），左右对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    {
      text: '把上边向下折 1.8 cm，作为飞翼高密度前缘第一折。',
      do: (m) => m.fold({ a: [0, 18], b: [210, 18], move: [105, 4] }),
    },
    {
      text: '继续向下连续卷折 3 次，压出扎实的前缘配重梁。',
      note: '折痕距原顶边：3.7、5.7、7.8 cm。',
      do: (m) => {
        const ys = [37, 57, 78];
        ys.forEach((y, i) => m.fold({ a: [0, y], b: [210, y], move: [105, y - 4], arrow: i === 0 }));
      },
    },
    { text: '沿中线向后轻折出飞翼中脊（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。离机腹仅 0.8 cm 折下极浅龙骨飞翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 8);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '沿翼尖折起 1.2 cm 翼梢小翼，充当无尾飞翼的方向安定面。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 12);
        FoldKit.winglets(m, a, b, out);
      },
    },
    {
      text: '后缘轻翘 10° 形成 S 形反射翼型（Reflex Camber）。',
      do: (m) => FoldKit.elevators(m, [14, 148], [94, 148], 9, 10),
    },
  ],
  pose: FoldKit.flyPose({ keel: 26, dihedral: 12, extra: FoldKit.tips(90).concat(FoldKit.elev(10)) }),
};
