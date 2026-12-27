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
      text: '两个上角折向中线压出折痕后展开。',
      do: (m) => {
        m.crease({ a: [105, 0], b: [0, 105], move: [0, 0] });
        m.crease({ a: [105, 0], b: [210, 105], move: [210, 0] });
      },
    },
    {
      text: '左右两边分别斜折到中线，并把露出的上角沿中线翻出，形成台风战机标志性前鸭翼。',
      do: (m) => {
        m.fold({ a: [105, 0], b: [210, 253.49], move: [210, 150], name: 'fR' });
        m.fold({
          a: [105, -5],
          b: [105, 200],
          move: [60, 60],
          only: FoldKit.movedBy('fR'),
          name: 'cR',
        });
        m.fold({ a: [105, 0], b: [0, 253.49], move: [0, 150], name: 'fL' });
        m.fold({
          a: [105, -5],
          b: [105, 200],
          move: [150, 60],
          only: FoldKit.movedBy('fL'),
          name: 'cL',
        });
      },
    },
    {
      text: '把机头尖向下折至两片折边交点（距顶边 7.4 cm），压实机头。',
      do: (m) => m.fold({ a: [0, 74.25], b: [210, 74.25], move: m.pt(105, 0), name: 'nose' }),
    },
    {
      text: '两片前鸭翼微调后掠角，令其像欧洲台风战机一样紧凑贴近机鼻两侧。',
      do: (m) => {
        m.fold({
          a: [135.76, 74.25],
          b: [105, 148.49],
          move: m.pt(210, 0),
          only: (f, mm) => cornerR(f) && !FoldKit.movedBy('nose')(f, mm),
          name: 'cR2',
        });
        m.fold({
          a: [74.24, 74.25],
          b: [105, 148.49],
          move: m.pt(0, 0),
          only: (f, mm) => cornerL(f) && !FoldKit.movedBy('nose')(f, mm),
          name: 'cL2',
        });
        m.fold({ a: [135.76, 74.25], b: [105, 105], move: m.pt(210, 0), only: FoldKit.movedBy('cR2') });
        m.fold({ a: [74.24, 74.25], b: [105, 105], move: m.pt(0, 0), only: FoldKit.movedBy('cL2') });
      },
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。折下大三角主翼（机头 1.8 cm、机尾 3.8 cm）；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(87, 74.25), m.pt(67, 297)),
    },
    {
      text: '主翼外缘折起 1.2 cm 小翼。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 12);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 4, extra: FoldKit.tips(90) }),
};
