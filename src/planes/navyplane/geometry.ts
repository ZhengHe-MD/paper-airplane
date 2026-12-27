import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把三角机头向下折，折线距顶边 11.4 cm。',
      do: (m) => m.fold({ a: [0, 114], b: [210, 114], move: m.pt(105, 0) }),
    },
    {
      text: '新的左右上角再折向中线，做出宽厚舰载机机头。',
      do: (m) => {
        m.fold({ a: [105, 114], b: [0, 219], move: [5, 118] });
        m.fold({ a: [105, 114], b: [210, 219], move: [205, 118] });
      },
    },
    { text: '沿中线对折（谷折）。', do: (m) => FoldKit.halve(m, 'valley') },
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
      text: '距翼尖 3.0 cm 处向上大角度折起外段折叠翼（约 70°），模仿航母舰载机折叠机翼造型。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 30);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 6, extra: FoldKit.tips(110) }),
};
