import { FoldKit, H, type Face, type FoldDefinition } from '@/engine/fold';

const oc = H.oc;

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    {
      text: '上边分别对齐左右两边，折出两条对角折痕后展开。',
      do: (m) => {
        m.crease({ a: [0, 0], b: [210, 210], move: [210, 0] });
        m.crease({ a: [210, 0], b: [0, 210], move: [0, 0] });
      },
    },
    {
      text: '沿对角线交点的水平线把上半部分向下折。',
      do: (m) => m.fold({ a: [0, 105], b: [210, 105], move: [105, 50] }),
    },
    {
      text: '把两侧的三角沿对角折痕“内翻折”塞进中间，压成一个大三角（双三角基本形）。',
      do: (m) => {
        const front = (f: Face) => oc(f)[1] < 105;
        m.reverseFold({ a: [105, 105], b: [0, 210], move: [4, 110], front });
        m.reverseFold({ a: [105, 105], b: [210, 210], move: [206, 110], front });
      },
    },
    {
      text: '只翻起最上面两层：左右两个底角折到顶点。',
      do: (m) => {
        m.fold({
          a: [105, 210],
          b: [157.5, 157.5],
          move: [205, 206],
          only: (f) => oc(f)[1] < 105,
          name: 'flapR',
        });
        m.fold({
          a: [105, 210],
          b: [52.5, 157.5],
          move: [5, 206],
          only: (f) => oc(f)[1] < 105,
          name: 'flapL',
        });
      },
    },
    {
      text: '两片小三角的外侧边再折向中线（像风筝）。',
      do: (m) => {
        m.fold({
          a: [105, 210],
          b: [135.75, 135.75],
          move: [150, 158],
          only: FoldKit.movedBy('flapR'),
          name: 'kiteR',
        });
        m.fold({
          a: [105, 210],
          b: [74.25, 135.75],
          move: [60, 158],
          only: FoldKit.movedBy('flapL'),
          name: 'kiteL',
        });
      },
    },
    {
      text: '把顶点向下折约 2.8 cm，尖端塞进两片“风筝”的下面固定。',
      zoom: 1.6,
      do: (m) =>
        m.fold({
          a: [40, 132.8],
          b: [170, 132.8],
          move: [105, 110],
          under: (f) => f.hist.includes(m.names.kiteR!) || f.hist.includes(m.names.kiteL!),
        }),
    },
    { text: '沿中线轻轻向后对折（不要压死），机头的层在下面。', do: (m) => FoldKit.halve(m) },
    {
      text: '两侧翼尖各折出 2.4 cm 宽的小翼。',
      view: [['rotate', 90]],
      do: (m) => {
        const p = m.pt(24.3, 297);
        const q = m.pt(24.3, 190);
        const out = m.pt(2, 290);
        m.fold({ a: p, b: q, move: out, dir: 'valley', only: FoldKit.front(), name: 'tipF' });
        m.fold({
          a: p,
          b: q,
          move: out,
          dir: 'mountain',
          only: FoldKit.back(),
          name: 'tipB',
          anno: false,
        });
      },
    },
  ],
  pose: [
    { op: 'half', deg: 120, sym: true },
    { op: 'tipF', deg: 90 },
    { op: 'tipB', deg: 90 },
  ],
  view: { yaw: -30, pitch: 55 },
  cam: { az: -45, el: 40 },
};
