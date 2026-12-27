import { FoldKit, H, type Face, type FoldDefinition } from '@/engine/fold';

const oc = H.oc;
const cornerR = (f: Face) => 210 - oc(f)[0] + oc(f)[1] < 105;
const cornerL = (f: Face) => oc(f)[0] + oc(f)[1] < 105;

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    {
      text: '两个上角折向中线，压出折痕后展开。',
      do: (m) => {
        m.crease({ a: [105, 0], b: [0, 105], move: [0, 0] });
        m.crease({ a: [105, 0], b: [210, 105], move: [210, 0] });
      },
    },
    {
      text: '左右两边斜折向中线并把两片前角翻出，做出蜻蜓修长的前一对翅膀。',
      do: (m) => {
        m.fold({ a: [105, 0], b: [210, 253.49], move: [210, 150], name: 'fR' });
        m.fold({
          a: [105, -5],
          b: [105, 200],
          move: [60, 60],
          only: FoldKit.movedBy('fR'),
        });
        m.fold({ a: [105, 0], b: [0, 253.49], move: [0, 150], name: 'fL' });
        m.fold({
          a: [105, -5],
          b: [105, 200],
          move: [150, 60],
          only: FoldKit.movedBy('fL'),
        });
      },
    },
    {
      text: '把机头尖向下折至交叉点（距顶边 7.4 cm），做出蜻蜓复眼钝头。',
      do: (m) => m.fold({ a: [0, 74.25], b: [210, 74.25], move: m.pt(105, 0), name: 'head' }),
    },
    {
      text: '两片前翼平展微掠，留作蜻蜓的前翼升力面。',
      do: (m) => {
        m.fold({
          a: [135.76, 74.25],
          b: [105, 148.49],
          move: m.pt(210, 0),
          only: (f, mm) => cornerR(f) && !FoldKit.movedBy('head')(f, mm),
          name: 'wR',
        });
        m.fold({
          a: [74.24, 74.25],
          b: [105, 148.49],
          move: m.pt(0, 0),
          only: (f, mm) => cornerL(f) && !FoldKit.movedBy('head')(f, mm),
          name: 'wL',
        });
        m.fold({ a: [135.76, 74.25], b: [105, 92], move: m.pt(210, 0), only: FoldKit.movedBy('wR') });
        m.fold({ a: [74.24, 74.25], b: [105, 92], move: m.pt(0, 0), only: FoldKit.movedBy('wL') });
      },
    },
    { text: '沿中线向后对折（山折），形成纤细蜻蜓尾身。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。折下狭长后翼（机头 2.0 cm、机尾 3.6 cm）；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(85, 74.25), m.pt(69, 297)),
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 6 }),
};
