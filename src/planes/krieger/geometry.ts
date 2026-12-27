import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '两条斜边再次折向中线，做成细长箭身。',
      do: (m) => FoldKit.edgesToCentre(m, [105, 0], [0, 105], [210, 105]),
    },
    {
      text: '将机头尖向下折 5.4 cm，把多层折纸集中在机鼻。',
      do: (m) => m.fold({ a: [0, 54], b: [210, 54], move: m.pt(105, 0) }),
    },
    {
      text: '沿中线对折（谷折），所有配重层包入机身内部。',
      do: (m) => FoldKit.halve(m, 'valley'),
    },
    {
      text: '转成侧视。折下机翼：机头处离机腹 1.2 cm，机尾处 3.5 cm；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(117, 54), m.pt(140, 297)),
    },
    {
      text: '翼尖折出 1.0 cm 小翼以稳住高速滑翔航迹。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 10);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 5, extra: FoldKit.tips(90) }),
};
