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
      text: '两个上角轻度斜折，减少翼尖多余面积。',
      do: (m) => {
        m.fold({ a: [52, 0], b: [0, 210], move: [0, 0] });
        m.fold({ a: [245, 0], b: [297, 210], move: [297, 0] });
      },
    },
    {
      text: '把上边向下折 1.4 cm，再连续向上下方卷折 5 次（每次递增 1.5 mm），形成极细密的长翼前缘梁。',
      note: '折痕距顶边：1.4、3.0、4.7、6.6、8.6、10.8 cm。',
      do: (m) => {
        [14, 30, 47, 66, 86, 108].forEach((y, i) =>
          m.fold({ a: [0, y], b: [297, y], move: [148.5, y - 4], arrow: i === 0 }),
        );
      },
    },
    { text: '沿中线对折（谷折），前缘梁包在里面。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。平行于机腹、离机腹 1.6 cm 折下细长高展弦比滑翔翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 16);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '两侧翼尖向上折出 1.2 cm 小翼。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 12);
        FoldKit.winglets(m, a, b, out);
      },
    },
    {
      text: '两侧机翼后缘轻轻向上捋起约 12°。',
      do: (m) => FoldKit.elevators(m, [285, 210], [166, 210], 11, 12),
    },
  ],
  pose: FoldKit.flyPose({ keel: 10, dihedral: 11, extra: FoldKit.tips(90).concat(FoldKit.elev(12)) }),
  view: { yaw: -30, pitch: 40 },
};
