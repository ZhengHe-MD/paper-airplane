import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 210,
  steps: [
    { text: '取 21 cm 正方形折纸，纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    {
      text: '把上边向下折 2.0 cm。',
      do: (m) => m.fold({ a: [0, 20], b: [210, 20], move: [105, 5] }),
    },
    {
      text: '继续向下卷折 3 次，压出圆润厚实的仓鸮前缘。',
      note: '折痕距原顶边：4.2、6.6、9.2 cm。',
      do: (m) => {
        const ys = [42, 66, 92];
        ys.forEach((y, i) => m.fold({ a: [0, y], b: [210, y], move: [105, y - 5], arrow: i === 0 }));
      },
    },
    { text: '沿中线对折（谷折）。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。离机腹 1.6 cm 平行折下宽阔圆润鸮翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 16);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '后缘轻翘 12° 带来如猫头鹰般悄无声息的超慢巡航。',
      do: (m) => FoldKit.elevators(m, [18, 210], [88, 210], 11, 12),
    },
  ],
  pose: FoldKit.flyPose({ keel: 11, dihedral: 11, extra: FoldKit.elev(12) }),
};
