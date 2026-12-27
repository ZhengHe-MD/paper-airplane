import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把机头尖向下折，折线距顶边 12.8 cm。',
      do: (m) => m.fold({ a: [0, 128], b: [210, 128], move: m.pt(105, 0) }),
    },
    {
      text: '上方两角折向中线，压平。',
      do: (m) => {
        m.fold({ a: [105, 128], b: [0, 233], move: [5, 132] });
        m.fold({ a: [105, 128], b: [210, 233], move: [205, 132] });
      },
    },
    { text: '沿中线对折（谷折），机头配重收入内部。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。平行于机腹、离机腹 1.8 cm 折下舒展鸽翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 18);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '两侧机翼后缘轻轻向上折起 18° 鸽尾升降舵。',
      do: (m) => FoldKit.elevators(m, [210, 297], [123, 297], 13, 18),
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 10, extra: FoldKit.elev(18) }),
};
