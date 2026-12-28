import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 297,
  H: 210,
  steps: [
    { text: '横放 A4 纸，左右对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    {
      text: '将上方两角折向中线，做出 B-2 标志性的宽阔后掠飞翼前缘。',
      do: (m) => {
        m.fold({ a: [148.5, 0], b: [43.5, 105], move: [0, 0] });
        m.fold({ a: [148.5, 0], b: [253.5, 105], move: [297, 0] });
      },
    },
    {
      text: '把前缘尖顶向下折 5.4 cm，把所有重心压到飞翼前梁上。',
      do: (m) => m.fold({ a: [0, 54], b: [297, 54], move: [148.5, 12] }),
    },
    {
      text: '再向下平折 3.2 cm（距顶边 8.6 cm），加厚无尾飞翼的中心配重。',
      do: (m) => m.fold({ a: [0, 86], b: [297, 86], move: [148.5, 68] }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。离机腹仅 1.1 cm 折下无尾大飞翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 11);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '后缘轻翘 12° 作为无尾飞翼开裂式舵面与反射配平。',
      do: (m) => FoldKit.elevators(m, [18, 210], [136, 210], 11, 12),
    },
  ],
  pose: FoldKit.flyPose({ keel: 20, dihedral: 11, extra: FoldKit.elev(12) }),
};
