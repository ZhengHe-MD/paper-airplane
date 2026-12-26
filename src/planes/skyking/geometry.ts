import { FoldKit, H, type FoldDefinition } from '@/engine/fold';

const oc = H.oc;

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '沿中线山折后展开（折痕凸向自己）。', do: (m) => FoldKit.centreCrease(m, 'mountain') },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '上下对折压出半长折痕后展开（整张纸一起折）。',
      do: (m) => m.crease({ a: [0, 148.5], b: [210, 148.5], move: [105, 60] }),
    },
    {
      text: '整个机头向下折，让两侧的角落到半长折痕上。',
      do: (m) => m.fold({ a: [0, 126.75], b: [210, 126.75], move: m.pt(105, 0) }),
    },
    {
      text: '上方两角各折向中线，压出 45° 折痕后展开。',
      do: (m) => {
        m.crease({ a: [105, 126.75], b: [0, 231.75], move: [2, 130] });
        m.crease({ a: [105, 126.75], b: [210, 231.75], move: [208, 130] });
      },
    },
    {
      text: '两侧边各对齐到刚才的 45° 折痕上折好。',
      do: (m) => {
        m.fold({ a: [0, 231.75], b: [43.49, 126.75], move: [0, 150] });
        m.fold({ a: [210, 231.75], b: [166.51, 126.75], move: [210, 150] });
      },
    },
    {
      text: '沿 45° 折痕折好，两角在中线相遇，形成新的尖机头。',
      do: (m) => {
        m.fold({ a: [105, 126.75], b: [0, 231.75], move: [30, 135] });
        m.fold({ a: [105, 126.75], b: [210, 231.75], move: [180, 135] });
      },
    },
    {
      text: '把第 4 步倒扣下来的三角尖向后折，塞到三角和机身之间。',
      zoom: 2,
      do: (m) =>
        m.fold({
          a: [60, 237.19],
          b: [150, 237.19],
          move: [105, 250],
          dir: 'mountain',
          only: (f) => oc(f)[1] < 126.75,
          under: (f) => oc(f)[1] < 126.75,
        }),
    },
    {
      text: '把机头尖端折到两角相遇的点，压出折痕后展开。',
      do: (m) => m.crease({ a: [0, 157.5], b: [210, 157.5], move: m.pt(105, 126.75) }),
    },
    { text: '沿中线山折对折，所有翼片留在外侧。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。沿刚才的折痕把机头尖“内翻折”塞进两层之间，得到 3 cm 高的平头。',
      view: [['rotate', 90]],
      zoom: 1.6,
      note: '户田原版在这里用压平折做了一个更精巧的锁扣；内翻折外形一样，简单一些。',
      do: (m) => {
        const k = m.pt(105, 157.5);
        const b = m.bounds();
        m.reverseFold({
          a: [k[0], b.y1 + 5],
          b: [k[0], b.y0 - 5],
          move: [b.x1 + 10, k[1] - 5],
          front: FoldKit.front(),
        });
      },
    },
    {
      text: '平行于机腹、离机腹 1.5 cm 折下机翼；背面同样。',
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 15.38);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '沿原纸侧边 1.5 cm 宽折出翼尖小翼（和机身一样高）。',
      do: (m) => FoldKit.winglets(m, m.pt(15.38, 297), m.pt(15.38, 216.37), m.pt(2, 280)),
    },
    {
      text: '用手指把两侧机翼后缘轻轻捋出向上的弧度（升降舵），一点点试。',
      do: (m) => FoldKit.elevators(m, [15.38, 297], [89.62, 297], 12, 18),
    },
  ],
  pose: FoldKit.flyPose({ keel: 10, dihedral: 8, extra: FoldKit.tips(90).concat(FoldKit.elev(18)) }),
};
