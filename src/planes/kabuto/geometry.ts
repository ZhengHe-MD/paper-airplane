import { FoldKit, type FoldDefinition } from '@/engine/fold';

const S = 210;

export const geometry: FoldDefinition = {
  W: S,
  H: S,
  steps: [
    { text: '取正方形折纸（21 × 21 cm）。纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把顶角向下折 4.8 cm，形成武士盔的前额护板。',
      do: (m) => m.fold({ a: [0, 48], b: [S, 48], move: m.pt(S / 2, 0) }),
    },
    {
      text: '再把最上边向下折 2.8 cm，叠出厚实的盔檐前缘。',
      do: (m) => m.fold({ a: [0, 76], b: [S, 76], move: [S / 2, 54] }),
    },
    { text: '沿中线轻轻向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。离机腹 1.5 cm 折下宽阔飞翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 15);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '两侧翼尖折起 1.8 cm 小翼，像头盔两侧的立角。',
      do: (m) => FoldKit.winglets(m, m.pt(18, S), m.pt(18, 120), m.pt(2, 185)),
    },
  ],
  pose: FoldKit.flyPose({ keel: 18, dihedral: 10, extra: FoldKit.tips(90) }),
  view: { yaw: -30, pitch: 48 },
};
