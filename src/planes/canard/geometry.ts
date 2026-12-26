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
      text: '右边斜着向左折，让第 2 步的折痕贴到中线上。',
      do: (m) => m.fold({ a: [105, 0], b: [210, 253.49], move: [210, 150], name: 'fR' }),
    },
    {
      text: '把跑到中线左边的那个角，沿中线（也就是第 2 步的折痕）翻回右边：它伸出机身外，成为右侧的鸭翼。',
      do: (m) =>
        m.fold({
          a: [105, -5],
          b: [105, 200],
          move: [60, 60],
          only: FoldKit.movedBy('fR'),
          name: 'cR',
        }),
    },
    {
      text: '左边照做：斜着折过来，再把角沿中线翻回左边。',
      do: (m) => {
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
      text: '把尖头向下折，尖端落在两侧折边相交的点上；新的上边正好连起两只鸭翼的尖。',
      do: (m) => m.fold({ a: [0, 74.25], b: [210, 74.25], move: m.pt(105, 0), name: 'nose' }),
    },
    {
      text: '再把尖端向上折回到上边。',
      do: (m) =>
        m.fold({
          a: [0, 111.37],
          b: [210, 111.37],
          move: m.pt(105, 0),
          only: FoldKit.movedBy('nose'),
        }),
    },
    {
      text: '两只鸭翼各向内折，尖端碰到中线。',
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
      },
    },
    {
      text: '以鸭翼根部的外角为轴，把鸭翼斜着翻出来，向后掠约 45°。',
      note: '掠角可以自己试：越小越像平直的前翼，越大越稳。',
      do: (m) => {
        m.fold({ a: [135.76, 74.25], b: [105, 105], move: m.pt(210, 0), only: FoldKit.movedBy('cR2') });
        m.fold({ a: [74.24, 74.25], b: [105, 105], move: m.pt(0, 0), only: FoldKit.movedBy('cL2') });
      },
    },
    { text: '沿中线向后对折（山折），翼片和鸭翼都在外侧下方。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。按图示斜线折下主翼（机头处 2.5 cm、机尾 5 cm 高）；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(80, 74.25), m.pt(55, 297)),
    },
  ],
  pose: FoldKit.flyPose({ keel: 14, dihedral: 4 }),
};
