import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把三角机头向下折到底边方向（折线距顶边 11.4 cm）。',
      do: (m) => m.fold({ a: [0, 114], b: [210, 114], move: m.pt(105, 0) }),
    },
    {
      text: '把新的上边再次向下折 2.8 cm，做出航天飞机轨道器圆钝厚实的热防护机鼻。',
      do: (m) => m.fold({ a: [0, 142], b: [210, 142], move: [105, 120] }),
    },
    {
      text: '左右上角各小折一刀，收出轨道器标志性的双三角翼前段过渡。',
      do: (m) => {
        m.fold({ a: [75, 142], b: [0, 217], move: [5, 146] });
        m.fold({ a: [135, 142], b: [210, 217], move: [205, 146] });
      },
    },
    { text: '沿中线对折（谷折），所有厚层藏进宽厚轨道器机身。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。平行于机腹、离机腹 2.2 cm 折下厚重三角翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 22);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '机翼后缘轻轻向上折起 16° 襟副翼，模仿轨道器再入大气层后的无动力滑翔姿态。',
      do: (m) => FoldKit.elevators(m, [210, 297], [127, 297], 13, 16),
    },
  ],
  pose: FoldKit.flyPose({ keel: 14, dihedral: 6, extra: FoldKit.elev(16) }),
};
