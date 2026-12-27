import { FoldKit, H, type FoldDefinition, type StepDefinition } from '@/engine/fold';

const oc = H.oc;

export const nakamuraBaseSteps: StepDefinition[] = [
  {
    text: '纵向对折压出中线后展开；在两侧边的中点（14.85 cm 处）掐一个小记号。',
    do: (m) => {
      FoldKit.centreCrease(m);
      m.mark({ type: 'dot', p: [0, 148.5] });
      m.mark({ type: 'dot', p: [210, 148.5] });
    },
  },
  { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
  {
    text: '把尖角向下折：折线在三角形底边和记号正中间，两侧的角正好落到记号上。',
    do: (m) => {
      m.fold({ a: [0, 126.75], b: [210, 126.75], move: m.pt(105, 0) });
      m.mark({ type: 'dot', p: [0, 148.5] });
      m.mark({ type: 'dot', p: [210, 148.5] });
    },
  },
  {
    text: '新的两角再折向中线。原来的尖角会从下面露出约 2 cm。',
    do: (m) => {
      m.fold({ a: [105, 126.75], b: [0, 231.75], move: [0, 130] });
      m.fold({ a: [105, 126.75], b: [210, 231.75], move: [210, 130] });
    },
  },
  {
    text: '把露出来的小尖角向上折，压住两片翼片。这就是锁，日本叫它へそ，肚脐。',
    zoom: 2.4,
    do: (m) =>
      m.fold({
        a: [60, 231.75],
        b: [150, 231.75],
        move: m.pt(105, 0),
        only: (f) => oc(f)[1] < 126.75,
      }),
  },
  { text: '沿中线向后对折（山折），锁扣留在外侧、成为机腹。', do: (m) => FoldKit.halve(m) },
  {
    text: '转成侧视。从机头到机尾“下 1/3”处折下机翼；背面同样。',
    view: [['rotate', 90]],
    badges: ['背面同样'],
    do: (m) => FoldKit.wings(m, m.pt(105, 126.75), m.pt(70, 297)),
  },
];

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: nakamuraBaseSteps,
  pose: FoldKit.flyPose({ keel: 14, dihedral: 6 }),
};
