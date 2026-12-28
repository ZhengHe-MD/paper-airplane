import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '尖角向下折至距顶边 11.4 cm。',
      do: (m) => m.fold({ a: [0, 114], b: [210, 114], move: m.pt(105, 0) }),
    },
    {
      text: '再把平顶向下折 2.4 cm，模拟海盗战机粗壮的星型发动机长机头。',
      do: (m) => m.fold({ a: [0, 138], b: [210, 138], move: [105, 120] }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。离机腹 2.0 cm 平行折下内段机翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 20);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '宽幅向上折出 2.4 cm 外段机翼（展开至 140°），配合微下反内翼呈现 F4U 倒海鸥翼！',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 24);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: -3, extra: FoldKit.tips(140) }),
};
