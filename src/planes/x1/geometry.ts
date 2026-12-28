import { FoldKit, H, type FoldDefinition } from '@/engine/fold';

const oc = H.oc;

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '尖角向下折至距顶边 11.2 cm。',
      do: (m) => m.fold({ a: [0, 112], b: [210, 112], move: m.pt(105, 0) }),
    },
    {
      text: '左右上角折向中线，留出底部锁片。',
      do: (m) => {
        m.fold({ a: [105, 112], b: [0, 217], move: [5, 116] });
        m.fold({ a: [105, 112], b: [210, 217], move: [205, 116] });
      },
    },
    {
      text: '向上折起锁片锁紧子弹形前机身。',
      zoom: 2.3,
      do: (m) =>
        m.fold({
          a: [60, 217],
          b: [150, 217],
          move: m.pt(105, 0),
          only: (f) => oc(f)[1] < 112,
        }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。离机腹 2.5 cm 平行折下短直破音机翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 25);
        FoldKit.wings(m, p, q);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 11, dihedral: 4 }),
};
