import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 297,
  H: 210,
  steps: [
    { text: '横放 A4 纸，左右对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    {
      text: '把上边向下折 2.2 cm。',
      do: (m) => m.fold({ a: [0, 22], b: [297, 22], move: [148.5, 6] }),
    },
    {
      text: '继续向下卷折 3 次，折出横贯全翼展的轻质主梁。',
      note: '折痕距原顶边：4.6、7.2、10.0 cm。',
      do: (m) => {
        const ys = [46, 72, 100];
        ys.forEach((y, i) => m.fold({ a: [0, y], b: [297, y], move: [148.5, y - 5], arrow: i === 0 }));
      },
    },
    { text: '沿中线对折（谷折），主梁藏于机身内侧。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。平行于机腹、离机腹 1.6 cm 折下超宽翼展主翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 16);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '后缘轻翘 10° 作为柔和低速升降舵。',
      do: (m) => FoldKit.elevators(m, [18, 210], [130, 210], 11, 10),
    },
  ],
  pose: FoldKit.flyPose({ keel: 10, dihedral: 10, extra: FoldKit.elev(10) }),
};
