import { FoldKit, H, type FoldDefinition } from '@/engine/fold';

const oc = H.oc;

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把上半部向下折至距顶边 12.8 cm。',
      do: (m) => m.fold({ a: [0, 128], b: [210, 128], move: m.pt(105, 0) }),
    },
    {
      text: '左右上角折向中线，留出中央凤冠锁舌。',
      do: (m) => {
        m.fold({ a: [105, 128], b: [0, 233], move: [5, 132] });
        m.fold({ a: [105, 128], b: [210, 233], move: [205, 132] });
      },
    },
    {
      text: '将中央锁舌向上翻折锁紧。',
      zoom: 2.3,
      do: (m) =>
        m.fold({
          a: [60, 233],
          b: [150, 233],
          move: m.pt(105, 0),
          only: (f) => oc(f)[1] < 128,
        }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。离机腹 1.6 cm 平行折下舒展长尾凤翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 16);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '外翼向上微翘折出 2.0 cm 展翅尾羽（130° 斜上反）。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 20);
        FoldKit.winglets(m, a, b, out);
      },
    },
    {
      text: '后缘轻翘 11° 令它舒展滑翔。',
      do: (m) => FoldKit.elevators(m, [22, 297], [86, 297], 11, 11),
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 8, extra: FoldKit.tips(130).concat(FoldKit.elev(11)) }),
};
