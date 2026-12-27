import { renderPose } from '@/engine/diagram';
import { FoldKit, type FoldDefinition } from '@/engine/fold';

const CONE_C = 256;

export const geometry: FoldDefinition = {
  W: 297,
  H: 210,
  steps: [
    {
      text: '横放 A4 纸。上边向下折 6.0 cm。',
      do: (m) => m.fold({ a: [0, 60], b: [297, 60], move: [148.5, 10] }),
    },
    {
      text: '折好的边继续向下对折至 9.0 cm 处，压平折痕。',
      do: (m) => m.fold({ a: [0, 90], b: [297, 90], move: [148.5, 70] }),
    },
    {
      text: '再向下对折一次（距顶边 10.5 cm），压出厚实前缘进气环。',
      do: (m) => m.fold({ a: [0, 105], b: [297, 105], move: [148.5, 95] }),
    },
    {
      text: '卷成前宽后略收的微锥形筒翼：前缘重叠约 3.5 cm、尾缘重叠约 5.5 cm，插入夹层锁紧。',
      note: '前宽后窄的微锥形让气流在尾部微微加速并自带俯仰阻尼。',
      figure: (s) =>
        renderPose(FoldKit.curl(s.pre, 0.65, { C: CONE_C, taper: -8 }), { yaw: 0, pitch: 60, cls: 'pose' }),
      do: (m) => {
        const snap = m.snapshot();
        m.custom((k) => FoldKit.curl(snap, k, { C: CONE_C, taper: -8 }));
      },
    },
  ],
  shape: (b, k) => FoldKit.curl(b.final, k, { C: CONE_C, taper: -8, turn: -Math.PI / 2 }),
  view: { yaw: -30, pitch: 24 },
  ringWing: true,
};
