import { FoldKit, H, type Face, type FoldDefinition } from '@/engine/fold';

const oc = H.oc;
const S = 210;

export const geometry: FoldDefinition = {
  W: S,
  H: S,
  steps: [
    {
      text: '取正方形折纸（21 × 21 cm）。两条对角线各折一次后展开。',
      do: (m) => {
        m.crease({ a: [0, 0], b: [S, S], move: [S, 0] });
        m.crease({ a: [S, 0], b: [0, S], move: [0, 0] });
      },
    },
    {
      text: '沿中线横着对折，上半部分向下压平。',
      do: (m) => m.fold({ a: [0, S / 2], b: [S, S / 2], move: [S / 2, 40] }),
    },
    {
      text: '把左右两侧沿对角折痕内翻折收进中间，压成折纸鹤常用的双三角基本形。',
      do: (m) => {
        const front = (f: Face) => oc(f)[1] < S / 2;
        m.reverseFold({ a: [S / 2, S / 2], b: [0, S], move: [4, S / 2 + 5], front });
        m.reverseFold({ a: [S / 2, S / 2], b: [S, S], move: [S - 4, S / 2 + 5], front });
      },
    },
    {
      text: '只翻起上层两个底角，折向顶点形成鹤胸配重。',
      do: (m) => {
        m.fold({
          a: [S / 2, S],
          b: [S * 0.75, S * 0.75],
          move: [S - 5, S - 4],
          only: (f) => oc(f)[1] < S / 2,
        });
        m.fold({
          a: [S / 2, S],
          b: [S * 0.25, S * 0.75],
          move: [5, S - 4],
          only: (f) => oc(f)[1] < S / 2,
        });
      },
    },
    {
      text: '把顶点向下折 2.6 cm 做成稳重的鹤首机头。',
      zoom: 1.6,
      do: (m) => m.fold({ a: [40, S / 2 + 26], b: [170, S / 2 + 26], move: [S / 2, S / 2 + 6] }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。平行于机腹、离机腹 1.6 cm 折下双层鹤翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 16);
        FoldKit.wings(m, p, q);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 14, dihedral: 9 }),
  view: { yaw: -30, pitch: 48 },
};
