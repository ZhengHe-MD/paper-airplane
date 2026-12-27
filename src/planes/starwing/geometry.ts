import { FoldKit, H, type Face, type FoldDefinition } from '@/engine/fold';

const oc = H.oc;

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    {
      text: '上边分别对齐左右两边，压出两条对角折痕后展开。',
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
      text: '把两侧三角沿对角折痕内翻折收进中间，压成双三角基本形。',
      do: (m) => {
        const front = (f: Face) => oc(f)[1] < 105;
        m.reverseFold({ a: [105, 105], b: [0, 210], move: [4, 110], front });
        m.reverseFold({ a: [105, 105], b: [210, 210], move: [206, 110], front });
      },
    },
    {
      text: '把最上层左右底角折向中线顶点，形成星形多面体前缘。',
      do: (m) => {
        m.fold({
          a: [105, 210],
          b: [157.5, 157.5],
          move: [205, 206],
          only: (f) => oc(f)[1] < 105,
        });
        m.fold({
          a: [105, 210],
          b: [52.5, 157.5],
          move: [5, 206],
          only: (f) => oc(f)[1] < 105,
        });
      },
    },
    {
      text: '把机头顶点向下折 3.4 cm 压实重心。',
      zoom: 1.6,
      do: (m) => m.fold({ a: [40, 139], b: [170, 139], move: [105, 112] }),
    },
    { text: '沿中线对折（谷折）。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。平行于机腹、离机腹 1.8 cm 折下星形宽翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 18);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '翼尖向上折起 1.6 cm 小翼。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 16);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 9, extra: FoldKit.tips(90) }),
};
