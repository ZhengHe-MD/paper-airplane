import { FoldKit, H, type FoldDefinition } from '@/engine/fold';

const oc = H.oc;

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把尖角向下折至距顶边 10.6 cm。',
      do: (m) => m.fold({ a: [0, 106], b: [210, 106], move: m.pt(105, 0) }),
    },
    {
      text: '左右上角折向中线，在下方留出锁鼻三角舌片。',
      do: (m) => {
        m.fold({ a: [105, 106], b: [0, 211], move: [5, 110] });
        m.fold({ a: [105, 106], b: [210, 211], move: [205, 110] });
      },
    },
    {
      text: '将舌片向上折紧，彻底锁死前机身各折层。',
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
      text: '转成侧视。从机头离腹 0.9 cm 到机尾离腹 2.1 cm 折下修长飞镖翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(114, 106), m.pt(126, 297)),
    },
  ],
  pose: FoldKit.flyPose({ keel: 13, dihedral: 6 }),
};
