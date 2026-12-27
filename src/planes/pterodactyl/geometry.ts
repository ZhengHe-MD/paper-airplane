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
      text: '上方两角折向中线，做出尖锐的翼龙长喙。',
      do: (m) => {
        m.fold({ a: [148.5, 0], b: [0, 148.5], move: [0, 0] });
        m.fold({ a: [148.5, 0], b: [297, 148.5], move: [297, 0] });
      },
    },
    {
      text: '把长喙尖端向下折 5.2 cm 再压平，增加头部配重。',
      do: (m) => m.fold({ a: [0, 52], b: [297, 52], move: m.pt(148.5, 0), name: 'beak' }),
    },
    {
      text: '把折下来的尖端向前翻出 2.6 cm，形成翼龙标志性前伸尖喙与头冠。',
      do: (m) =>
        m.fold({
          a: [0, 78],
          b: [297, 78],
          move: m.pt(148.5, 0),
          only: FoldKit.movedBy('beak'),
        }),
    },
    { text: '沿中线对折（谷折）。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。平行于机腹、离机腹 2.0 cm 折下超宽翼龙膜翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 20);
        FoldKit.wings(m, p, q);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 14, dihedral: 9 }),
  view: { yaw: -30, pitch: 44 },
};
