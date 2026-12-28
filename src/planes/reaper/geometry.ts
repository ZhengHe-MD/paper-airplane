import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 297,
  H: 210,
  steps: [
    { text: '横放 A4 纸，左右对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    {
      text: '将左右上角向内微斜折 4.0 cm，减小长机翼两端阻力。',
      do: (m) => {
        m.fold({ a: [40, 0], b: [0, 40], move: [0, 0] });
        m.fold({ a: [257, 0], b: [297, 40], move: [297, 0] });
      },
    },
    {
      text: '把上边向下折 1.8 cm。',
      do: (m) => m.fold({ a: [0, 18], b: [297, 18], move: [148.5, 4] }),
    },
    {
      text: '连续向下卷折 5 次，造出高空长航时无人机的细长主翼。',
      note: '折痕距原顶边：3.8、6.0、8.4、11.0、13.8 cm。',
      do: (m) => {
        const ys = [38, 60, 84, 110, 138];
        ys.forEach((y, i) => m.fold({ a: [0, y], b: [297, y], move: [148.5, y - 5], arrow: i === 0 }));
      },
    },
    { text: '沿中线对折（谷折）。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。离机腹 1.5 cm 折下极细弦长长航时主翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 15);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '翼尖向上折出 1.3 cm V 尾风格外倾小翼（115°）。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 13);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 9, dihedral: 9, extra: FoldKit.tips(115) }),
};
