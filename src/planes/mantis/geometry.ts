import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把上半部向下折至距顶边 12.8 cm。',
      do: (m) => m.fold({ a: [0, 128], b: [210, 128], move: m.pt(105, 0) }),
    },
    {
      text: '再把前缘向下窄折 2.4 cm，收成紧致螳螂头。',
      do: (m) => m.fold({ a: [0, 152], b: [210, 152], move: [105, 136] }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。离机腹 2.4 cm 平行折下细长高腰机翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 24);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '翼尖向上折起 1.7 cm 镰刀状高小翼。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 17);
        FoldKit.winglets(m, a, b, out);
      },
    },
    {
      text: '后缘上翘 16° 让机身在慢飞中保持敏捷机动。',
      do: (m) => FoldKit.elevators(m, [18, 297], [80, 297], 12, 16),
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 12, extra: FoldKit.tips(90).concat(FoldKit.elev(16)) }),
};
