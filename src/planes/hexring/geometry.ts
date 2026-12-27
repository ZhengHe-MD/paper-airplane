import { renderPose } from '@/engine/diagram';
import { FoldKit, type FoldDefinition } from '@/engine/fold';

const HEX_C = 252;

export const geometry: FoldDefinition = {
  W: 297,
  H: 210,
  steps: [
    {
      text: '横放 A4 纸。上边向下折 6.4 cm。',
      do: (m) => m.fold({ a: [0, 64], b: [297, 64], move: [148.5, 10] }),
    },
    {
      text: '折好的边继续向下对折至 9.6 cm 处。',
      do: (m) => m.fold({ a: [0, 96], b: [297, 96], move: [148.5, 76] }),
    },
    {
      text: '再对折一次压出 1.6 cm 宽的 8 层前缘加强带。',
      do: (m) => m.fold({ a: [0, 112], b: [297, 112], move: [148.5, 102] }),
    },
    {
      text: '沿纸长每约 4.2 cm 轻压一道纵向棱线，把两端互插重叠约 4.5 cm，撑成正六边形棱柱环翼。',
      note: '六条纵向折棱显著提升了环翼的抗压扁刚度，落地不易变形。',
      figure: (s) =>
        renderPose(FoldKit.curl(s.pre, 0.68, { C: HEX_C, sides: 6 }), { yaw: 0, pitch: 60, cls: 'pose' }),
      do: (m) => {
        const snap = m.snapshot();
        m.custom((k) => FoldKit.curl(snap, k, { C: HEX_C, sides: 6 }));
      },
    },
  ],
  shape: (b, k) => FoldKit.curl(b.final, k, { C: HEX_C, sides: 6, turn: -Math.PI / 2 }),
  view: { yaw: -30, pitch: 24 },
  ringWing: true,
};
