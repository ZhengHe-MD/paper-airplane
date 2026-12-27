import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把机头尖向下折，折线距顶边 12.0 cm。',
      do: (m) => m.fold({ a: [0, 120], b: [210, 120], move: m.pt(105, 0) }),
    },
    {
      text: '新的左右上角向中线合折，做出抗冲击特技机头。',
      do: (m) => {
        m.fold({ a: [105, 120], b: [0, 225], move: [5, 125] });
        m.fold({ a: [105, 120], b: [210, 225], move: [205, 125] });
      },
    },
    { text: '沿中线对折（谷折）。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。平行于机腹、离机腹 2.0 cm 折下特技主翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 20);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '两侧翼尖向上折起 1.4 cm 小翼，防止翻筋斗时侧翻失控。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 14);
        FoldKit.winglets(m, a, b, out);
      },
    },
    {
      text: '机翼后缘向上折起 36° 大角度特技升降舵。',
      do: (m) => FoldKit.elevators(m, [196, 297], [125, 297], 14, 36),
    },
  ],
  pose: FoldKit.flyPose({ keel: 14, dihedral: 6, extra: FoldKit.tips(90).concat(FoldKit.elev(36)) }),
};
