import { FoldKit, H, type FoldDefinition } from '@/engine/fold';

const oc = H.oc;

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把机头折层整体向下折，折线距顶边 11.4 cm。',
      do: (m) => m.fold({ a: [0, 114], b: [210, 114], move: m.pt(105, 0) }),
    },
    {
      text: '左右上角对称斜折向中线，留出锹形虫双颚般的前缘阶梯。',
      do: (m) => {
        m.fold({ a: [95, 114], b: [0, 209], move: [5, 120] });
        m.fold({ a: [115, 114], b: [210, 209], move: [205, 120] });
      },
    },
    {
      text: '把底端露出的小尖角向上翻折，扣住双颚前片。',
      zoom: 2.3,
      do: (m) =>
        m.fold({
          a: [60, 209],
          b: [150, 209],
          move: m.pt(105, 0),
          only: (f) => oc(f)[1] < 114,
        }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。平行于机腹、离机腹 2.0 cm 折下宽厚甲虫翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 20);
        FoldKit.wings(m, p, q);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 14, dihedral: 9 }),
};
