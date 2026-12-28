import { FoldKit, H, type FoldDefinition } from '@/engine/fold';

const oc = H.oc;

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '两条斜边再折向中线，拉出游隼俯冲时的流线前胸。',
      do: (m) => FoldKit.edgesToCentre(m, [105, 0], [0, 105], [210, 105]),
    },
    {
      text: '把机头尖向下折至距顶边 11.8 cm。',
      do: (m) => m.fold({ a: [0, 118], b: [210, 118], move: m.pt(105, 0) }),
    },
    {
      text: '新的左右前角折向中线，下方留出锁扣尖。',
      do: (m) => {
        m.fold({ a: [105, 118], b: [0, 223], move: [5, 122] });
        m.fold({ a: [105, 118], b: [210, 223], move: [205, 122] });
      },
    },
    {
      text: '向上翻折锁扣尖锁紧游隼前身。',
      zoom: 2.3,
      do: (m) =>
        m.fold({
          a: [60, 223],
          b: [150, 223],
          move: m.pt(105, 0),
          only: (f) => oc(f)[1] < 118,
        }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。从机头离腹 1.2 cm 到机尾离腹 2.4 cm 折下掠角锋利的游隼翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(117, 118), m.pt(129, 297)),
    },
  ],
  pose: FoldKit.flyPose({ keel: 11, dihedral: 5 }),
};
