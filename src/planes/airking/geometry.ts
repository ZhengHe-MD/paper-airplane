import { FoldKit, H, type FoldDefinition } from '@/engine/fold';

const oc = H.oc;

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '尖角向下折至距顶边 12.6 cm，配重直抵重心前方。',
      do: (m) => m.fold({ a: [0, 126], b: [210, 126], move: m.pt(105, 0) }),
    },
    {
      text: '新上角折向中线并留出中央小锁尖。',
      do: (m) => {
        m.fold({ a: [105, 126], b: [0, 231], move: [5, 130] });
        m.fold({ a: [105, 126], b: [210, 231], move: [205, 130] });
      },
    },
    {
      text: '小锁尖向上翻折扣住翼根。',
      zoom: 2.3,
      do: (m) =>
        m.fold({
          a: [60, 231],
          b: [150, 231],
          move: m.pt(105, 0),
          only: (f) => oc(f)[1] < 126,
        }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。机头离腹 1.0 cm、机尾离腹 2.6 cm 斜折下高速竞距翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(115, 126), m.pt(131, 297)),
    },
    {
      text: '翼尖向上折起 1.2 cm 抗风小翼。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 12);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 6, extra: FoldKit.tips(90) }),
};
