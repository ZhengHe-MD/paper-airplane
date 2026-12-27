import { FoldKit, H, type FoldDefinition } from '@/engine/fold';

const oc = H.oc;

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把三角机头向下折，折线距顶边 12.4 cm。',
      do: (m) => m.fold({ a: [0, 124], b: [210, 124], move: m.pt(105, 0) }),
    },
    {
      text: '新的左右上角向中线合折。',
      do: (m) => {
        m.fold({ a: [105, 124], b: [0, 229], move: [5, 128] });
        m.fold({ a: [105, 124], b: [210, 229], move: [205, 128] });
      },
    },
    {
      text: '把下方露出的小三角向上翻折锁紧机腹底部。',
      zoom: 2.2,
      do: (m) =>
        m.fold({
          a: [60, 229],
          b: [150, 229],
          move: m.pt(105, 0),
          only: (f) => oc(f)[1] < 124,
        }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。平行于机腹、离机腹 2.4 cm 折下结实宽翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 24);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '翼尖向上折出 1.6 cm 小翼。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 16);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 8, extra: FoldKit.tips(90) }),
};
