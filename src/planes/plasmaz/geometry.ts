import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '沿三角底边（距顶边 10.5 cm）把整个尖头向下折。',
      do: (m) => m.fold({ a: [0, 105], b: [210, 105], move: m.pt(105, 0), name: 'noseDown' }),
    },
    {
      text: '把向下折的尖端再往上折回 4.5 cm，形成“Z”字褶皱配重层。',
      do: (m) =>
        m.fold({
          a: [0, 165],
          b: [210, 165],
          move: m.pt(105, 0),
          only: FoldKit.movedBy('noseDown'),
        }),
    },
    {
      text: '新的左右两个上角折向中线，收拢前缘。',
      do: (m) => {
        m.fold({ a: [105, 105], b: [0, 210], move: [5, 110] });
        m.fold({ a: [105, 105], b: [210, 210], move: [205, 110] });
      },
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。折下修长机翼：机头处离机腹 1.0 cm，机尾处 2.6 cm；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(95, 105), m.pt(79, 297)),
    },
    {
      text: '两侧翼尖向上折出 1.4 cm 小翼。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 14);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 7, extra: FoldKit.tips(90) }),
};
