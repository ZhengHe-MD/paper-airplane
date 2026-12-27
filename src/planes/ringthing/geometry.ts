import { renderPose } from '@/engine/diagram';
import { FoldKit, type FoldDefinition } from '@/engine/fold';

const RING_C = 246;

export const geometry: FoldDefinition = {
  W: 297,
  H: 210,
  steps: [
    {
      text: '横放 A4 纸。上边向下折 5.2 cm（约 1/4 高度），压实折痕。',
      do: (m) => m.fold({ a: [0, 52], b: [297, 52], move: [148.5, 10] }),
    },
    {
      text: '沿下沿继续向下对折一次（距顶边 10.4 cm），做出宽厚前缘环带。',
      do: (m) => m.fold({ a: [0, 104], b: [297, 104], move: [148.5, 70] }),
    },
    {
      text: '再向下对折一次（距顶边 13.0 cm），形成更紧凑致密的 8 层细环带，留出更短更干脆的圆环翼弦。',
      do: (m) => m.fold({ a: [0, 130], b: [297, 130], move: [148.5, 114] }),
    },
    {
      text: '厚带朝内卷成圆筒，把一端插进另一端环带夹层重叠约 5 cm 锁紧。',
      note: '比普通纸筒机弦长更短、前缘更重，掷出旋转后速度更快、穿透力更强。',
      figure: (s) => renderPose(FoldKit.curl(s.pre, 0.65, { C: RING_C }), { yaw: 0, pitch: 60, cls: 'pose' }),
      do: (m) => {
        const snap = m.snapshot();
        m.custom((k) => FoldKit.curl(snap, k, { C: RING_C }));
      },
    },
  ],
  shape: (b, k) => FoldKit.curl(b.final, k, { C: RING_C, turn: -Math.PI / 2 }),
  view: { yaw: -30, pitch: 24 },
  ringWing: true,
};
