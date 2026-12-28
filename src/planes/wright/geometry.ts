import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 297,
  H: 210,
  steps: [
    { text: '横放 A4 纸，左右对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    {
      text: '上边向下折 2.8 cm，作为莱特飞行者前置梁第一折。',
      do: (m) => m.fold({ a: [0, 28], b: [297, 28], move: [148.5, 6] }),
    },
    {
      text: '再向下平折两次（距顶边 5.8、9.0 cm），构建方正复古的木布机翼前梁。',
      do: (m) => {
        m.fold({ a: [0, 58], b: [297, 58], move: [148.5, 42], arrow: true });
        m.fold({ a: [0, 90], b: [297, 90], move: [148.5, 74], arrow: false });
      },
    },
    { text: '沿中线对折（谷折）。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。离机腹 2.2 cm 平行折下矩形平直机翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 22);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '翼尖向下微折 1.5 cm 端板，呼应莱特飞行者翼间支柱框架感。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 15);
        FoldKit.winglets(m, a, b, out, false);
      },
    },
    {
      text: '后缘轻翘 9° 维持 1903 年小鹰镇般的低速平稳掠地飞行。',
      do: (m) => FoldKit.elevators(m, [18, 210], [126, 210], 11, 9),
    },
  ],
  pose: FoldKit.flyPose({ keel: 10, dihedral: 8, extra: FoldKit.tips(92).concat(FoldKit.elev(9)) }),
};
