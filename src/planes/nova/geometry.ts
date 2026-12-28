import { FoldKit, H, type FoldDefinition } from '@/engine/fold';

const oc = H.oc;

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '两条斜边折向中线。',
      do: (m) => FoldKit.edgesToCentre(m, [105, 0], [0, 105], [210, 105]),
    },
    {
      text: '将机头折层向下折至距顶边 10.6 cm。',
      do: (m) => m.fold({ a: [0, 106], b: [210, 106], move: m.pt(105, 0) }),
    },
    {
      text: '左右上角再折向中线，留出中央锁舌。',
      do: (m) => {
        m.fold({ a: [105, 106], b: [0, 211], move: [5, 110] });
        m.fold({ a: [105, 106], b: [210, 211], move: [205, 110] });
      },
    },
    {
      text: '向上翻折锁舌扣牢前缘，完成高密度新星锁核。',
      zoom: 2.3,
      do: (m) =>
        m.fold({
          a: [60, 211],
          b: [150, 211],
          move: m.pt(105, 0),
          only: (f) => oc(f)[1] < 106,
        }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。离机腹 1.6 cm 平行折下宽三角竞速大翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 16);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '沿翼尖折起 1.1 cm 细小翼。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 11);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 6, extra: FoldKit.tips(90) }),
};
