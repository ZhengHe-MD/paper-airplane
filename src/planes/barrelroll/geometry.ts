import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把尖角向下折至距顶边 10.0 cm，使横滚惯量集中在中轴线。',
      do: (m) => m.fold({ a: [0, 100], b: [210, 100], move: m.pt(105, 0) }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。离机腹 1.8 cm 平行折下灵敏宽翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 18);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '一侧后缘上翘 24°、另一侧下压 -10°（差动副翼），产生强烈滚转力矩完成桶滚！',
      do: (m) => FoldKit.elevators(m, [14, 297], [86, 297], 13, 24, -10),
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 3, extra: FoldKit.elev(24, -10) }),
};
