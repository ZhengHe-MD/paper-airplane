import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 297,
  H: 210,
  steps: [
    {
      text: '横放 A4 纸。左右对折压出中线后展开。',
      do: (m) => m.crease({ a: [148.5, 0], b: [148.5, 210], move: [297, 105] }),
    },
    {
      text: '把上边向下折 3.2 cm，再向下折 3.4 cm，做出宽厚弹性的蝙蝠翼前缘。',
      do: (m) => {
        m.fold({ a: [0, 32], b: [297, 32], move: [148.5, 8] });
        m.fold({ a: [0, 66], b: [297, 66], move: [148.5, 42], arrow: false });
      },
    },
    {
      text: '两个上角各向外侧斜折一角，收出蝙蝠翼展般的折线肩部。',
      do: (m) => {
        m.fold({ a: [95, 66], b: [0, 161], move: [5, 72] });
        m.fold({ a: [202, 66], b: [297, 161], move: [292, 72] });
      },
    },
    { text: '沿中线向后对折（山折），让中线富有弹性。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。离机腹仅 1.4 cm 折下超宽蝠翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 14);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '两侧机翼后缘向上轻折 22°，轻投时翼面会随气流微微扇动起伏。',
      do: (m) => FoldKit.elevators(m, [0, 210], [134, 210], 14, 22),
    },
  ],
  pose: FoldKit.flyPose({ keel: 20, dihedral: 10, extra: FoldKit.elev(22) }),
  view: { yaw: -30, pitch: 44 },
};
