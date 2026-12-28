import { FoldKit, H, type FoldDefinition } from '@/engine/fold';

const oc = H.oc;

export const geometry: FoldDefinition = {
  W: 216,
  H: 356,
  steps: [
    { text: '取美标 Legal 加长纸（21.6 × 35.6 cm），纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '两条斜边再折向中线，充分利用 Legal 纸的修长纵向尺度。',
      do: (m) => FoldKit.edgesToCentre(m, [108, 0], [0, 108], [216, 108]),
    },
    {
      text: '把机头折层向下折至距顶边 12.6 cm，把厚重纸层压向前段。',
      do: (m) => m.fold({ a: [0, 126], b: [216, 126], move: m.pt(108, 0) }),
    },
    {
      text: '新左右上角折向中线，留出中央锁舌。',
      do: (m) => {
        m.fold({ a: [108, 126], b: [0, 234], move: [5, 130] });
        m.fold({ a: [108, 126], b: [216, 234], move: [211, 130] });
      },
    },
    {
      text: '向上翻折锁舌扣死长箭前身。',
      zoom: 2.3,
      do: (m) =>
        m.fold({
          a: [60, 234],
          b: [156, 234],
          move: m.pt(108, 0),
          only: (f) => oc(f)[1] < 126,
        }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。机头离腹 1.2 cm、机尾离腹 2.6 cm 折下超长流线弹道翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(120, 126), m.pt(134, 356)),
    },
    {
      text: '沿翼尖折起 1.2 cm 窄小翼。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 12);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 11, dihedral: 5, extra: FoldKit.tips(90) }),
};
