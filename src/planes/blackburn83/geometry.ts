import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    {
      text: '把上边向下折 2.2 cm。',
      do: (m) => m.fold({ a: [0, 22], b: [210, 22], move: [105, 6] }),
    },
    {
      text: '连同折好的部分连续向下卷折 4 次，每次略宽 2 mm，卷出宽实前缘梁。',
      note: '折痕距原顶边：4.6、7.2、10.0、13.0 cm。',
      do: (m) => {
        const ys = [46, 72, 100, 130];
        ys.forEach((y, i) => m.fold({ a: [0, y], b: [210, y], move: [105, y - 5], arrow: i === 0 }));
      },
    },
    { text: '沿中线对折（谷折），前缘梁包在机身里面。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。平行于机腹、离机腹 2.2 cm 折下机翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 22);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '沿原纸外侧折起 1.5 cm 宽小翼。',
      do: (m) => FoldKit.winglets(m, m.pt(195, 297), m.pt(195, 145), m.pt(209, 250)),
    },
    {
      text: '机翼后缘轻轻向上捋出约 14° 升降舵。',
      do: (m) => FoldKit.elevators(m, [195, 297], [127, 297], 12, 14),
    },
  ],
  pose: FoldKit.flyPose({ keel: 10, dihedral: 7, extra: FoldKit.tips(90).concat(FoldKit.elev(14)) }),
};
