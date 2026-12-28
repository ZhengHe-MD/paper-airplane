import { FoldKit, H, type FoldDefinition } from '@/engine/fold';

const oc = H.oc;

export const geometry: FoldDefinition = {
  W: 150,
  H: 150,
  steps: [
    { text: '取标准 15 × 15 cm 日本千纸鹤折纸（折り紙），纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把尖角向下折至距顶边 7.1 cm，尖端逼近底边。',
      do: (m) => m.fold({ a: [0, 71], b: [150, 71], move: m.pt(75, 0) }),
    },
    {
      text: '左右上角折向中线，留出下方中央小锁片。',
      do: (m) => {
        m.fold({ a: [64, 71], b: [0, 135], move: [4, 75] });
        m.fold({ a: [86, 71], b: [150, 135], move: [146, 75] });
      },
    },
    {
      text: '向上翻折小锁片锁紧千纸鹤色纸前胸。',
      zoom: 2.3,
      do: (m) =>
        m.fold({
          a: [44, 135],
          b: [106, 135],
          move: m.pt(75, 0),
          only: (f) => oc(f)[1] < 71,
        }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。离机腹 1.2 cm 平行折下轻盈小翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 12);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '沿翼尖折起 0.9 cm 精细小翼。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 9);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 9, extra: FoldKit.tips(90) }),
};
