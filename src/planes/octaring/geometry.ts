import { renderPose } from '@/engine/diagram';
import { FoldKit, type FoldDefinition } from '@/engine/fold';

const OCT_C = 256;

export const geometry: FoldDefinition = {
  W: 297,
  H: 210,
  steps: [
    {
      text: '横放 A4 纸。上边向下折 5.8 cm。',
      do: (m) => m.fold({ a: [0, 58], b: [297, 58], move: [148.5, 10] }),
    },
    {
      text: '折好的边继续向下对折至 8.7 cm 处。',
      do: (m) => m.fold({ a: [0, 87], b: [297, 87], move: [148.5, 70] }),
    },
    {
      text: '再向下对折一次压出 1.45 cm 宽的 8 层紧实前缘加强环。',
      do: (m) => m.fold({ a: [0, 101.5], b: [297, 101.5], move: [148.5, 93] }),
    },
    {
      text: '沿纸长每约 3.2 cm 压一道纵向折棱，把两端互插重叠约 4 cm，撑成正八边形棱柱环翼。',
      note: '八棱柱兼具圆筒环翼的气动平滑与多边形的抗压扁刚度。',
      figure: (s) =>
        renderPose(FoldKit.curl(s.pre, 0.7, { C: OCT_C, sides: 8 }), { yaw: 0, pitch: 58, cls: 'pose' }),
      do: (m) => {
        const snap = m.snapshot();
        m.custom((k) => FoldKit.curl(snap, k, { C: OCT_C, sides: 8 }));
      },
    },
  ],
  shape: (b, k) => FoldKit.curl(b.final, k, { C: OCT_C, sides: 8, turn: -Math.PI / 2 }),
  view: { yaw: -28, pitch: 22 },
  ringWing: true,
};
