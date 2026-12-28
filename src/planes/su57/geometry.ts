import { FoldKit, H, type FoldDefinition } from '@/engine/fold';

const oc = H.oc;

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把上半部向下折至距顶边 11.6 cm。',
      do: (m) => m.fold({ a: [0, 116], b: [210, 116], move: m.pt(105, 0) }),
    },
    {
      text: '左右上角折向中线，留出中央锁舌。',
      do: (m) => {
        m.fold({ a: [105, 116], b: [0, 221], move: [5, 120] });
        m.fold({ a: [105, 116], b: [210, 221], move: [205, 120] });
      },
    },
    {
      text: '锁舌向上折紧，压出宽扁升力体机腹。',
      zoom: 2.3,
      do: (m) =>
        m.fold({
          a: [60, 221],
          b: [150, 221],
          move: m.pt(105, 0),
          only: (f) => oc(f)[1] < 116,
        }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。离机腹 1.5 cm 平行折下宽大梯形隐身主翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 15);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '翼尖折起 1.5 cm 外倾垂尾小翼（112° 外倾）。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 15);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 16, dihedral: 6, extra: FoldKit.tips(112) }),
};
