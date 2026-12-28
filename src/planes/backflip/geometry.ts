import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 210,
  steps: [
    { text: '取 21 cm 正方形折纸，纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把尖角向下折至距顶边 8.0 cm，造出极短俯仰惯量机身。',
      do: (m) => m.fold({ a: [0, 80], b: [210, 80], move: m.pt(105, 0) }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。离机腹 1.6 cm 平行折下短宽特技大翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 16);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '翼尖折起 1.4 cm 小翼锁紧垂直平面轨迹。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 14);
        FoldKit.winglets(m, a, b, out);
      },
    },
    {
      text: '两侧机翼后缘大幅上翘 32°，令它刚一出手就紧贴空中完成利落后空翻！',
      do: (m) => FoldKit.elevators(m, [18, 210], [88, 210], 14, 32),
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 9, extra: FoldKit.tips(90).concat(FoldKit.elev(32)) }),
};
