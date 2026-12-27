import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 297,
  H: 210,
  steps: [
    {
      text: '横放 A4 纸。左右对折压出中线后展开。',
      do: (m) => m.crease({ a: [148.5, 0], b: [148.5, 210], move: [297, 105] }),
    },
    {
      text: '把上边向下折 1.8 cm。',
      do: (m) => m.fold({ a: [0, 18], b: [297, 18], move: [148.5, 5] }),
    },
    {
      text: '连续向下卷折 3 次，形成厚实平直的前缘横梁。',
      note: '折痕距顶边：3.7、5.7、7.8 cm。',
      do: (m) => {
        [37, 57, 78].forEach((y, i) =>
          m.fold({ a: [0, y], b: [297, y], move: [148.5, y - 5], arrow: i === 0 }),
        );
      },
    },
    { text: '沿中线对折（谷折），前缘横梁包在里面。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。平行于机腹、离机腹 2.0 cm 折下宽阔机翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 20);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '在距翼尖 3.8 cm 处向下微折外段机翼，做出海鸥标志性的海鸥翼（M 形弯翼）。',
      do: (m) => FoldKit.winglets(m, m.pt(259, 210), m.pt(259, 95), m.pt(294, 170), false),
    },
  ],
  pose: FoldKit.flyPose({ keel: 14, dihedral: 14, extra: FoldKit.tips(155) }),
};
