import { FoldKit, H, type FoldDefinition } from '@/engine/fold';

const oc = H.oc;

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把上半部向下折至距顶边 13.8 cm。',
      do: (m) => m.fold({ a: [0, 138], b: [210, 138], move: m.pt(105, 0) }),
    },
    {
      text: '左右上角折向中线，留出中央锁舌。',
      do: (m) => {
        m.fold({ a: [105, 138], b: [0, 243], move: [5, 142] });
        m.fold({ a: [105, 138], b: [210, 243], move: [205, 142] });
      },
    },
    {
      text: '向上折起锁舌扣死两翼，形成斯巴达盾甲般厚重机头。',
      zoom: 2.3,
      do: (m) =>
        m.fold({
          a: [60, 243],
          b: [150, 243],
          move: m.pt(105, 0),
          only: (f) => oc(f)[1] < 138,
        }),
    },
    {
      text: '把最前端再向后平折 1.5 cm，做出耐撞平头装甲。',
      zoom: 1.8,
      do: (m) => m.fold({ a: [0, 153], b: [210, 153], move: m.pt(105, 138) }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。离机腹 1.4 cm 到机尾 2.8 cm 折下紧凑重镖翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(119, 153), m.pt(133, 297)),
    },
    {
      text: '翼尖折起 1.2 cm 短小翼。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 12);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 5, extra: FoldKit.tips(90) }),
};
