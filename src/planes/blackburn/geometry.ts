import { FoldKit, type FoldDefinition } from '@/engine/fold';

const BH = 271.8;

export const geometry: FoldDefinition = {
  W: 210,
  H: BH,
  steps: [
    {
      text: '把 A4 纸从一端裁掉 2.5 cm（成为 21 × 27.2 cm）。纵向对折压出中线后展开。',
      do: (m) => FoldKit.centreCrease(m),
    },
    {
      text: '两个上角折向中线，折痕恰好通过同侧的下角。',
      do: (m) => {
        m.fold({ a: [54.62, 0], b: [0, BH], move: [0, 0] });
        m.fold({ a: [155.38, 0], b: [210, BH], move: [210, 0] });
      },
    },
    {
      text: '把上边向下折 1.4 cm。',
      do: (m) => m.fold({ a: [0, 13.9], b: [210, 13.9], move: [105, 5] }),
    },
    {
      text: '连同折好的部分继续向下卷折 7 次，每次比上一次宽一点（折痕位置如图）。',
      note: '折痕距原顶边：2.9、4.6、6.5、8.5、10.7、13.0、15.4 cm。',
      do: (m) => {
        const ys = [29.34, 46.32, 64.85, 84.93, 106.54, 129.71, 154.41];
        ys.forEach((y, i) => m.fold({ a: [0, y], b: [210, y], move: [105, y - 4], arrow: i === 0 }));
      },
    },
    { text: '沿中线对折（谷折），卷边和两侧翼片包在里面。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。平行于机腹、离机腹 2.4 cm 折下机翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 23.8);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '翼尖折出三角形小翼：机头处为零，到机尾宽 1.3 cm。',
      do: (m) => FoldKit.winglets(m, m.pt(186.41, 154.41), m.pt(197.65, BH), m.pt(209, 250)),
    },
    {
      text: '两侧机翼后缘轻轻向上捋出弧度。',
      do: (m) => FoldKit.elevators(m, [197.65, BH], [128.16, BH], 12, 15),
    },
  ],
  pose: FoldKit.flyPose({ keel: 10, dihedral: 6, extra: FoldKit.tips(90).concat(FoldKit.elev(15)) }),
};
