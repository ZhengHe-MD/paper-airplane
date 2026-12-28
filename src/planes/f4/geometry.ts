import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把上半部向下折至距顶边 11.0 cm。',
      do: (m) => m.fold({ a: [0, 110], b: [210, 110], move: m.pt(105, 0) }),
    },
    {
      text: '平头再向下折 2.2 cm，压出鬼怪战机特有的沉重鼻端。',
      do: (m) => m.fold({ a: [0, 132], b: [210, 132], move: [105, 116] }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。离机腹 1.9 cm 折下平直内翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 19);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '外翼向上折出 2.0 cm 大斜上反外段（展开至 135°），还原 F-4 经典上折翼尖！',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 20);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 2, extra: FoldKit.tips(135) }),
};
