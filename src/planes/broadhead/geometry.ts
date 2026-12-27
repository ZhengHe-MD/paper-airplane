import { FoldKit, H, type FoldDefinition } from '@/engine/fold';

const oc = H.oc;

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把机头向下折，折线距顶边 13.6 cm，底边露出宽大菱形底面。',
      do: (m) => m.fold({ a: [0, 136], b: [210, 136], move: m.pt(105, 0) }),
    },
    {
      text: '新的左右上角各留 2.0 cm 平顶后斜折向中线，做出宽头菱形前缘。',
      do: (m) => {
        m.fold({ a: [85, 136], b: [0, 221], move: [5, 140] });
        m.fold({ a: [125, 136], b: [210, 221], move: [205, 140] });
      },
    },
    {
      text: '把下方露出的大号三角尖向上翻折，压紧锁住宽头两翼。',
      zoom: 2,
      do: (m) =>
        m.fold({
          a: [50, 221],
          b: [160, 221],
          move: m.pt(105, 0),
          only: (f) => oc(f)[1] < 136,
        }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。平行于机腹、离机腹 1.4 cm 折下超低龙骨宽翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 14);
        FoldKit.wings(m, p, q);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 9 }),
};
