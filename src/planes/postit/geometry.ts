import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 102,
  H: 102,
  steps: [
    { text: '取 4 × 4 英寸（10.2 × 10.2 cm）方形大号便利贴，纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线（若背胶在顶边，刚好自带前缘配重与粘合！）。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把尖角向下折至距顶边 4.0 cm。',
      do: (m) => m.fold({ a: [0, 40], b: [102, 40], move: m.pt(51, 0) }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。离机腹 0.9 cm 平行折下袖珍大翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 9);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '后缘轻轻微翘 10° 让巴掌大的便利贴稳稳飘起来。',
      do: (m) => FoldKit.elevators(m, [8, 102], [42, 102], 6, 10),
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 10, extra: FoldKit.elev(10) }),
};
