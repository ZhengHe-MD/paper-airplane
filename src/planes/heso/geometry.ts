import { FoldKit, H, type FoldDefinition } from '@/engine/fold';

const oc = H.oc;

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把三角机头向下折，折线在底边下方约 1 cm 处（距顶边 11.4 cm）。',
      do: (m) => m.fold({ a: [0, 114], b: [210, 114], move: m.pt(105, 0) }),
    },
    {
      text: '新的上方两角向中线合折，下面露出一个小三角“肚脐”。',
      do: (m) => {
        m.fold({ a: [105, 114], b: [0, 219], move: [5, 118] });
        m.fold({ a: [105, 114], b: [210, 219], move: [205, 118] });
      },
    },
    {
      text: '把露出的“肚脐”小三角向上翻折，扣住两片翼片。',
      zoom: 2.2,
      do: (m) =>
        m.fold({
          a: [60, 219],
          b: [150, 219],
          move: m.pt(105, 0),
          only: (f) => oc(f)[1] < 114,
        }),
    },
    { text: '沿中线向后对折（山折），肚脐锁片留在机腹外侧。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。平行于机腹、离机腹约 2.2 cm 折下平直机翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 22);
        FoldKit.wings(m, p, q);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 14, dihedral: 7 }),
};
