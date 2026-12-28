import { renderPose } from '@/engine/diagram';
import { FoldKit, type FoldDefinition } from '@/engine/fold';

const SQ_C = 248;

export const geometry: FoldDefinition = {
  W: 297,
  H: 210,
  steps: [
    {
      text: '横放 A4 纸。上边向下折 6.0 cm。',
      do: (m) => m.fold({ a: [0, 60], b: [297, 60], move: [148.5, 10] }),
    },
    {
      text: '继续向下对折至 9.0 cm 处，压实前缘厚度。',
      do: (m) => m.fold({ a: [0, 90], b: [297, 90], move: [148.5, 72] }),
    },
    {
      text: '再对折一次至 10.5 cm，形成厚实方形前缘框。',
      do: (m) => m.fold({ a: [0, 105], b: [297, 105], move: [148.5, 96] }),
    },
    {
      text: '把纸带四等分压出四条 90° 直角纵棱（每面约 6.2 cm），两端互插约 4.9 cm 扣成方形盒翼！',
      note: '顶底两面充当上下双翼，左右两面自动充当端板垂尾，不需旋转也能稳飞。',
      figure: (s) =>
        renderPose(FoldKit.curl(s.pre, 0.72, { C: SQ_C, sides: 4 }), { yaw: 0, pitch: 58, cls: 'pose' }),
      do: (m) => {
        const snap = m.snapshot();
        m.custom((k) => FoldKit.curl(snap, k, { C: SQ_C, sides: 4 }));
      },
    },
  ],
  shape: (b, k) => FoldKit.curl(b.final, k, { C: SQ_C, sides: 4, turn: -Math.PI / 2 }),
  view: { yaw: -32, pitch: 24 },
  ringWing: true,
};
