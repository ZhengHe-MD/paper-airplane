import { FoldKit, H, type FoldDefinition } from '@/engine/fold';

const oc = H.oc;

export const geometry: FoldDefinition = {
  W: 182,
  H: 257,
  steps: [
    { text: '取标准 JIS B5 纸（18.2 × 25.7 cm），纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把尖角向下折至距顶边 10.8 cm。',
      do: (m) => m.fold({ a: [0, 108], b: [182, 108], move: m.pt(91, 0) }),
    },
    {
      text: '左右上角折向中线，留出下方中央锁片。',
      do: (m) => {
        m.fold({ a: [91, 108], b: [0, 199], move: [5, 112] });
        m.fold({ a: [91, 108], b: [182, 199], move: [177, 112] });
      },
    },
    {
      text: '把下方露出的小锁片向上翻折扣紧。',
      zoom: 2.3,
      do: (m) =>
        m.fold({
          a: [52, 199],
          b: [130, 199],
          move: m.pt(91, 0),
          only: (f) => oc(f)[1] < 108,
        }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。从机头离腹 1.0 cm 到机尾离腹 2.0 cm 折下灵巧 B5 竞速翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(101, 108), m.pt(111, 257)),
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 6 }),
};
