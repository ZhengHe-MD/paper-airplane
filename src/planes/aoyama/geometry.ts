import { FoldKit, H, type FoldDefinition } from '@/engine/fold';

const oc = H.oc;

export const geometry: FoldDefinition = {
  W: 210,
  H: 210,
  steps: [
    { text: '用 21 cm 正方形纸，纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把尖角向下折至距顶边 10.0 cm，尖端接近底边。',
      do: (m) => m.fold({ a: [0, 100], b: [210, 100], move: m.pt(105, 0) }),
    },
    {
      text: '左右上角折向中线，在下方露出 1 cm 小锁片。',
      do: (m) => {
        m.fold({ a: [90, 100], b: [0, 190], move: [5, 106] });
        m.fold({ a: [120, 100], b: [210, 190], move: [205, 106] });
      },
    },
    {
      text: '向上翻起小锁片锁住两翼前缘。',
      zoom: 2.3,
      do: (m) =>
        m.fold({
          a: [60, 190],
          b: [150, 190],
          move: m.pt(105, 0),
          only: (f) => oc(f)[1] < 100,
        }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。离机腹 1.6 cm 折下后掠方纸翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 16);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '翼尖向上折起 1.2 cm 稳定小翼。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 12);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 9, extra: FoldKit.tips(90) }),
};
