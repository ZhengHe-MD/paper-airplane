import { FoldKit, H, type FoldDefinition } from '@/engine/fold';

const oc = H.oc;

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把上半部分向下折，折线距顶边 13.4 cm，像信封一样压实。',
      do: (m) => m.fold({ a: [0, 134], b: [210, 134], move: m.pt(105, 0) }),
    },
    {
      text: '新的上方两角向中线合折，下方露出小三角锁片。',
      do: (m) => {
        m.fold({ a: [105, 134], b: [0, 239], move: [5, 138] });
        m.fold({ a: [105, 134], b: [210, 239], move: [205, 138] });
      },
    },
    {
      text: '把露出的小三角向上翻折锁住两翼。',
      zoom: 2.2,
      do: (m) =>
        m.fold({
          a: [60, 239],
          b: [150, 239],
          move: m.pt(105, 0),
          only: (f) => oc(f)[1] < 134,
        }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。平行于机腹、离机腹 1.6 cm 折下宽阔鹰翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 16);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '翼尖外缘 2.0 cm 折出 45° 斜向上反翼梢，模仿大雕张开的初级飞羽。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 20);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 8, extra: FoldKit.tips(135) }),
};
