import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    {
      text: '把“底边”两个下角折向中线（与普通纸飞机完全相反，尖头在机尾！）。',
      do: (m) => {
        m.fold({ a: [105, 297], b: [0, 192], move: [0, 297] });
        m.fold({ a: [105, 297], b: [210, 192], move: [210, 297] });
      },
    },
    {
      text: '把平直的上边连续向下卷折 4 次，把绝大部分重量秘密压在平头前缘里。',
      note: '折痕距顶边：2.0、4.2、6.6、9.2 cm。这样虽然尖头朝后，重心却稳稳在平头这一端！',
      do: (m) => {
        [20, 42, 66, 92].forEach((y, i) =>
          m.fold({ a: [0, y], b: [210, y], move: [105, y - 5], arrow: i === 0 }),
        );
      },
    },
    { text: '沿中线对折（谷折），前缘卷梁藏进机腹。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。平行于机腹、离机腹 2.0 cm 折下机翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 20);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '两侧翼尖向上折出 1.4 cm 小翼，平头朝前、尖尾朝后掷出，视觉上就像整架飞机在倒着飞！',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 14);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 9, extra: FoldKit.tips(90) }),
};
