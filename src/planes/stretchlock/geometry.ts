import { FoldKit, H, type FoldDefinition } from '@/engine/fold';

const oc = H.oc;

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把三角机头向下折，折线距顶边 11.2 cm，保留更长的机身与翼弦。',
      do: (m) => m.fold({ a: [0, 112], b: [210, 112], move: m.pt(105, 0) }),
    },
    {
      text: '上方两角向中线合折，但顶边各留 1.0 cm，使下方露出更长锁片。',
      do: (m) => {
        m.fold({ a: [95, 112], b: [0, 207], move: [5, 116] });
        m.fold({ a: [115, 112], b: [210, 207], move: [205, 116] });
      },
    },
    {
      text: '把下方露出的小三角向上翻折锁紧两片翼片。',
      zoom: 2.2,
      do: (m) =>
        m.fold({
          a: [60, 207],
          b: [150, 207],
          move: m.pt(105, 0),
          only: (f) => oc(f)[1] < 112,
        }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。折下修长机翼：机头处离机腹 1.1 cm，机尾处 2.6 cm；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(94, 112), m.pt(79, 297)),
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 6 }),
};
