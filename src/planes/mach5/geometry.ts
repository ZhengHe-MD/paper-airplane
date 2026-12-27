import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '两条斜边再折向中线，形成高后掠角高速箭身。',
      do: (m) => FoldKit.edgesToCentre(m, [105, 0], [0, 105], [210, 105]),
    },
    {
      text: '将机头尖端向下折 8.2 cm，把多层纸集中压在前段，模仿高超声速乘波体的重机头。',
      do: (m) => m.fold({ a: [0, 82], b: [210, 82], move: m.pt(105, 0) }),
    },
    {
      text: '新的左右上角再次折向中线，收尖前缘并锁紧内部折层。',
      do: (m) => {
        m.fold({ a: [105, 82], b: [0, 187], move: [5, 86] });
        m.fold({ a: [105, 82], b: [210, 187], move: [205, 86] });
      },
    },
    { text: '沿中线对折（谷折），把多层配重包在机身内部。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。折下细长三角翼：机头处离机腹 1.4 cm，机尾处 3.0 cm；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(119, 82), m.pt(135, 297)),
    },
  ],
  pose: FoldKit.flyPose({ keel: 10, dihedral: 5 }),
};
