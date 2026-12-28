import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 420,
  H: 297,
  steps: [
    { text: '取整张 A3 绘图纸横放（42.0 × 29.7 cm），左右对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    {
      text: '上边向下折 3.0 cm，建立巨型机翼的宽厚前缘主梁。',
      do: (m) => m.fold({ a: [0, 30], b: [420, 30], move: [210, 8] }),
    },
    {
      text: '连同折好的部分继续向下卷折 4 次，确保 40 cm 级翼展在空中不弯折下垂！',
      note: '折痕距原顶边：6.3、9.9、13.8、18.0 cm。',
      do: (m) => {
        const ys = [63, 99, 138, 180];
        ys.forEach((y, i) => m.fold({ a: [0, y], b: [420, y], move: [210, y - 6], arrow: i === 0 }));
      },
    },
    { text: '沿中线对折（谷折），将五层厚实大梁牢牢夹进机身。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。离机腹 2.8 cm 平行折下近 36 cm 翼展的巨翼信天翁；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 28);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '沿翼尖折起 2.2 cm 巨型稳流小翼。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 22);
        FoldKit.winglets(m, a, b, out);
      },
    },
    {
      text: '后缘轻翘 10° 令这架庞然大物在大礼堂或操场上空庄严滑翔！',
      do: (m) => FoldKit.elevators(m, [24, 297], [182, 297], 16, 10),
    },
  ],
  pose: FoldKit.flyPose({ keel: 9, dihedral: 10, extra: FoldKit.tips(90).concat(FoldKit.elev(10)) }),
};
