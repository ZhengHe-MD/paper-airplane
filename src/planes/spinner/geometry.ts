import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把三角机头向下折 10.5 cm，做出短粗紧凑的滚转机身。',
      do: (m) => m.fold({ a: [0, 105], b: [210, 105], move: m.pt(105, 0) }),
    },
    { text: '沿中线对折（谷折）。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。平行于机腹、离机腹 2.2 cm 折下宽平主翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 22);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '在两翼后外角各折出一片 2.5 cm 宽的反向副翼：一侧向上翘 55°、另一侧向下弯 55°。',
      note: '短翼展配宽大反向副翼，让它在空中划出紧密连续的螺旋筒滚。',
      do: (m) => {
        m.fold({
          a: m.pt(210, 272),
          b: m.pt(160, 297),
          move: m.pt(208, 296),
          dir: 'valley',
          only: FoldKit.movedBy('wingF'),
          name: 'ailF',
          partial: 55,
        });
        m.fold({
          a: m.pt(0, 272),
          b: m.pt(50, 297),
          move: m.pt(2, 296),
          dir: 'valley',
          only: FoldKit.movedBy('wingB'),
          name: 'ailB',
          anno: false,
          partial: 55,
        });
      },
    },
  ],
  pose: FoldKit.flyPose({
    keel: 14,
    dihedral: 4,
    extra: [
      { op: 'ailF', deg: 125 },
      { op: 'ailB', deg: 125 },
    ],
  }),
};
