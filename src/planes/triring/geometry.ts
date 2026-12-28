import { renderPose } from '@/engine/diagram';
import { FoldKit, type FoldDefinition } from '@/engine/fold';

const TRI_C = 246;

export const geometry: FoldDefinition = {
  W: 297,
  H: 210,
  steps: [
    {
      text: '横放 A4 纸。上边向下折 6.2 cm。',
      do: (m) => m.fold({ a: [0, 62], b: [297, 62], move: [148.5, 10] }),
    },
    {
      text: '继续向下对折至 9.3 cm 处。',
      do: (m) => m.fold({ a: [0, 93], b: [297, 93], move: [148.5, 76] }),
    },
    {
      text: '再对折一次压出 1.55 cm 宽的 8 层前缘加强筋。',
      do: (m) => m.fold({ a: [0, 108.5], b: [297, 108.5], move: [148.5, 100] }),
    },
    {
      text: '沿纸长三等分压出三条 60° 折棱（每面约 8.2 cm），两端互插约 5 cm 扣成正三棱柱环翼！',
      note: '三角形截面天生具有最高几何抗变形刚度，任何方向着陆都不会压塌。',
      figure: (s) =>
        renderPose(FoldKit.curl(s.pre, 0.72, { C: TRI_C, sides: 3 }), { yaw: 0, pitch: 58, cls: 'pose' }),
      do: (m) => {
        const snap = m.snapshot();
        m.custom((k) => FoldKit.curl(snap, k, { C: TRI_C, sides: 3 }));
      },
    },
  ],
  shape: (b, k) => FoldKit.curl(b.final, k, { C: TRI_C, sides: 3, turn: -Math.PI / 2 }),
  view: { yaw: -32, pitch: 24 },
  ringWing: true,
};
