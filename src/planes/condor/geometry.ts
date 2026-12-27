import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    {
      text: '把上边向下折 1.8 cm，再连续向下卷折 5 次，压出沉实的前缘主梁。',
      note: '折痕距顶边：1.8、3.8、6.0、8.4、11.0、13.8 cm。',
      do: (m) => {
        [18, 38, 60, 84, 110, 138].forEach((y, i) =>
          m.fold({ a: [0, y], b: [210, y], move: [105, y - 5], arrow: i === 0 }),
        );
      },
    },
    { text: '沿中线对折（谷折），主梁藏在机身内部。', do: (m) => FoldKit.halve(m, 'valley') },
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
      text: '两侧翼尖向上折出 1.8 cm 宽小翼。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 18);
        FoldKit.winglets(m, a, b, out);
      },
    },
    {
      text: '两侧机翼后缘轻轻向上捋起约 12°。',
      do: (m) => FoldKit.elevators(m, [192, 297], [125, 297], 12, 12),
    },
  ],
  pose: FoldKit.flyPose({ keel: 10, dihedral: 9, extra: FoldKit.tips(90).concat(FoldKit.elev(12)) }),
};
