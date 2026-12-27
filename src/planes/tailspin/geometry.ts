import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '两条斜边再次折向中线。',
      do: (m) => FoldKit.edgesToCentre(m, [105, 0], [0, 105], [210, 105]),
    },
    {
      text: '把尖头向下折 4.5 cm，做成钝头。',
      do: (m) => m.fold({ a: [0, 45], b: [210, 45], move: m.pt(105, 0) }),
    },
    { text: '沿中线对折（谷折），翼片和钝头包在里面。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。把机翼上边折到贴齐机腹；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(113.95, 45), m.pt(164.08, 297)),
    },
    {
      text: '在两只机翼的后外角各折出一片三角襟翼：一片向上、一片向下。',
      note: '上下相反的两片襟翼让飞机一边飞一边绕机身滚转。',
      do: (m) => {
        m.fold({
          a: m.pt(210, 275),
          b: m.pt(161, 297),
          move: m.pt(208, 296),
          dir: 'valley',
          only: FoldKit.movedBy('wingF'),
          name: 'flapF',
          partial: 70,
        });
        m.fold({
          a: m.pt(0, 275),
          b: m.pt(49, 297),
          move: m.pt(2, 296),
          dir: 'valley',
          only: FoldKit.movedBy('wingB'),
          name: 'flapB',
          anno: false,
          partial: 70,
        });
      },
    },
  ],
  pose: FoldKit.flyPose({
    keel: 14,
    dihedral: 3,
    extra: [
      { op: 'flapF', deg: 110 },
      { op: 'flapB', deg: 110 },
    ],
  }),
};
