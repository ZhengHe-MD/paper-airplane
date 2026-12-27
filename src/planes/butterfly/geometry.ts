import { FoldKit, type FoldDefinition } from '@/engine/fold';

const S = 210;

export const geometry: FoldDefinition = {
  W: S,
  H: S,
  steps: [
    { text: '取正方形折纸（21 × 21 cm）。纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    {
      text: '把上边向下折 2.4 cm，再向下卷折两次（距原顶边 4.9、7.5 cm），形成蝴蝶轻盈的前翅筋脉。',
      do: (m) => {
        [24, 49, 75].forEach((y, i) =>
          m.fold({ a: [0, y], b: [S, y], move: [S / 2, y - 6], arrow: i === 0 }),
        );
      },
    },
    {
      text: '下方两个尾角各向上小折 2.8 cm，勾勒出蝴蝶圆润的后翅外廓。',
      do: (m) => {
        m.fold({ a: [0, S - 28], b: [28, S], move: [0, S] });
        m.fold({ a: [S, S - 28], b: [S - 28, S], move: [S, S] });
      },
    },
    { text: '沿中线轻轻向后对折（山折），做出柔和深 V 蝶翼。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。离机腹仅 1.2 cm 轻折双翼，让蝶翼舒展宽大；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 12);
        FoldKit.wings(m, p, q);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 18, dihedral: 15 }),
  view: { yaw: -30, pitch: 48 },
};
