import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 148,
  steps: [
    { text: '取横放 A5 纸（半张 A4），左右对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把尖角向下折至距顶边 6.8 cm，形成短小精悍的蝉头前胸。',
      do: (m) => m.fold({ a: [0, 68], b: [210, 68], move: m.pt(105, 0) }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。离机腹 1.2 cm 平行折下薄翼蝉翅；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 12);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '翼尖折起 1.0 cm 细翼梢。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 10);
        FoldKit.winglets(m, a, b, out);
      },
    },
    {
      text: '后缘微翘 10° 令 A5 短翼面轻快浮起。',
      do: (m) => FoldKit.elevators(m, [14, 148], [92, 148], 9, 10),
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 10, extra: FoldKit.tips(90).concat(FoldKit.elev(10)) }),
};
