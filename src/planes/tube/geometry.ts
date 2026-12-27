import { renderPose } from '@/engine/diagram';
import { FoldKit, type FoldDefinition } from '@/engine/fold';

const TUBE_C = 259;

export const geometry: FoldDefinition = {
  W: 297,
  H: 210,
  steps: [
    {
      text: '横放。上边向下折到约 2/3 高度（折线在 1/3 处）。',
      do: (m) => m.fold({ a: [0, 70], b: [297, 70], move: [148.5, 10] }),
    },
    {
      text: '折好的边再对折下去，贴到下面的毛边上。',
      do: (m) => m.fold({ a: [0, 105], b: [297, 105], move: [148.5, 80] }),
    },
    {
      text: '再对折一次，得到一条 1.75 cm 宽、8 层厚的带子。',
      do: (m) => m.fold({ a: [0, 122.5], b: [297, 122.5], move: [148.5, 110] }),
    },
    {
      text: '带子朝里，把纸卷成筒；一端插进另一端带子的夹层里，重叠约 4 cm。',
      note: '先把纸在桌边捋一捋，让它自然弯曲更好卷。插之前可以把第 3 折暂时打开，插好再折回去，锁得更牢。',
      figure: (s) => renderPose(FoldKit.curl(s.pre, 0.62, { C: TUBE_C }), { yaw: 0, pitch: 60, cls: 'pose' }),
      do: (m) => {
        const snap = m.snapshot();
        m.custom((k) => FoldKit.curl(snap, k, { C: TUBE_C }));
      },
    },
  ],
  shape: (b, k) => FoldKit.curl(b.final, k, { C: TUBE_C, turn: -Math.PI / 2 }),
  view: { yaw: -30, pitch: 22 },
  ringWing: true,
};
