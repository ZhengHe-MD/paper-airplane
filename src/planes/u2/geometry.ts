import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 297,
  H: 210,
  steps: [
    { text: '横放 A4 纸，左右对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    {
      text: '把上边向下折 1.8 cm，作为高空侦察机极细前缘主梁第一折。',
      do: (m) => m.fold({ a: [0, 18], b: [297, 18], move: [148.5, 4] }),
    },
    {
      text: '连同折层继续向下紧密卷折 5 次，造出极细高展弦比翼弦！',
      note: '折痕距原顶边：3.7、5.7、7.8、10.0、12.3 cm。',
      do: (m) => {
        const ys = [37, 57, 78, 100, 123];
        ys.forEach((y, i) => m.fold({ a: [0, y], b: [297, y], move: [148.5, y - 4], arrow: i === 0 }));
      },
    },
    { text: '沿中线对折（谷折），将六层高密度主梁夹紧在翼根中央。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。平行于机腹、离机腹 1.4 cm 折下超窄弦长、极高展弦比 U-2 侦察机大翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 14);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '后缘轻翘 8° 进入极高升阻比平流层式巡航。',
      do: (m) => FoldKit.elevators(m, [18, 210], [134, 210], 10, 8),
    },
  ],
  pose: FoldKit.flyPose({ keel: 9, dihedral: 9, extra: FoldKit.elev(8) }),
};
