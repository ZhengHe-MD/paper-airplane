import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把三角机头向下折 11.6 cm。',
      do: (m) => m.fold({ a: [0, 116], b: [210, 116], move: m.pt(105, 0) }),
    },
    {
      text: '把新的平顶再向下折 2.4 cm，把重量集中在飞蛾头部。',
      do: (m) => m.fold({ a: [0, 140], b: [210, 140], move: [105, 122] }),
    },
    { text: '沿中线对折（谷折）。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。平行于机腹、离机腹 1.6 cm 折下宽大蛾翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 16);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '两翼后缘大幅向上翘起 24°，展开时故意给足 16° 深 V 上反角，飞起来像飞蛾一样轻盈扑飞。',
      do: (m) => FoldKit.elevators(m, [210, 297], [122, 297], 14, 24),
    },
  ],
  pose: FoldKit.flyPose({ keel: 14, dihedral: 16, extra: FoldKit.elev(24) }),
};
