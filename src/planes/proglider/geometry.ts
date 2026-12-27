import { FoldKit, H, type FoldDefinition } from '@/engine/fold';

const oc = H.oc;

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把机头尖向下折，折线距顶边 13.0 cm，使重心略靠前且下方留出锁扣。',
      do: (m) => m.fold({ a: [0, 130], b: [210, 130], move: m.pt(105, 0) }),
    },
    {
      text: '新的上方两角向中线合折，下方露出小三角锁片。',
      do: (m) => {
        m.fold({ a: [105, 130], b: [0, 235], move: [5, 134] });
        m.fold({ a: [105, 130], b: [210, 235], move: [205, 134] });
      },
    },
    {
      text: '把下方露出的小三角向上翻折锁紧两翼。',
      zoom: 2.2,
      do: (m) =>
        m.fold({
          a: [60, 235],
          b: [150, 235],
          move: m.pt(105, 0),
          only: (f) => oc(f)[1] < 130,
        }),
    },
    { text: '沿中线向后对折（山折），锁片留在机腹外侧。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。平行于机腹、离机腹 1.5 cm 折下宽大机翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 15);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '翼尖向上折起 1.2 cm 竖直小翼。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 12);
        FoldKit.winglets(m, a, b, out);
      },
    },
    {
      text: '两侧机翼后缘轻轻向上捋出约 10° 微升降舵。',
      do: (m) => FoldKit.elevators(m, [14, 297], [88, 297], 11, 10),
    },
  ],
  pose: FoldKit.flyPose({ keel: 10, dihedral: 9, extra: FoldKit.tips(90).concat(FoldKit.elev(10)) }),
};
