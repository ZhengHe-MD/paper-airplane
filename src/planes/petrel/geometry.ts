import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 297,
  H: 210,
  steps: [
    { text: '横放 A4 纸，左右对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    {
      text: '左右上角折向中线（大掠角削肩），造出海燕修长的后掠翼型。',
      do: (m) => {
        m.fold({ a: [110, 0], b: [0, 110], move: [0, 0] });
        m.fold({ a: [187, 0], b: [297, 110], move: [297, 0] });
      },
    },
    {
      text: '把上边向下折 2.4 cm。',
      do: (m) => m.fold({ a: [0, 24], b: [297, 24], move: [148.5, 6] }),
    },
    {
      text: '继续向下卷折 3 次，压出强韧抗风的动态滑翔前梁。',
      note: '折痕距原顶边：5.0、7.8、10.8 cm。',
      do: (m) => {
        const ys = [50, 78, 108];
        ys.forEach((y, i) => m.fold({ a: [0, y], b: [297, y], move: [148.5, y - 5], arrow: i === 0 }));
      },
    },
    { text: '沿中线对折（谷折）。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。离机腹 1.5 cm 平行折下低阻海燕翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 15);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '沿翼尖折起 1.1 cm 细小翼。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 11);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 10, dihedral: 7, extra: FoldKit.tips(90) }),
};
