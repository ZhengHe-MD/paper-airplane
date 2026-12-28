import { FoldKit, H, type FoldDefinition } from '@/engine/fold';

const oc = H.oc;

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出清晰中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线，留出锐利尖头。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把两条斜边再折向中线，机头收束成细长锥体。',
      do: (m) => FoldKit.edgesToCentre(m, [105, 0], [0, 105], [210, 105]),
    },
    {
      text: '把机头折层整体向后折至距顶边 11.4 cm，把纸重集中在机头前段。',
      do: (m) => m.fold({ a: [0, 114], b: [210, 114], move: m.pt(105, 0) }),
    },
    {
      text: '新的左右前角再折向中线，形成双层锁定三角。',
      do: (m) => {
        m.fold({ a: [105, 114], b: [0, 219], move: [5, 118] });
        m.fold({ a: [105, 114], b: [210, 219], move: [205, 118] });
      },
    },
    {
      text: '把底端露出的小尖角向上折起锁住两翼前片。',
      zoom: 2.3,
      do: (m) =>
        m.fold({
          a: [65, 219],
          b: [145, 219],
          move: m.pt(105, 0),
          only: (f) => oc(f)[1] < 114,
        }),
    },
    { text: '沿中线向后对折（山折），把锁扣包在机腹外侧。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。机头留 1.1 cm、机尾留 2.2 cm 折下高速窄机翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(116, 114), m.pt(127, 297)),
    },
    {
      text: '沿翼尖平行折起 1.1 cm 细小翼，抑制高速偏航。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 11);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 11, dihedral: 5, extra: FoldKit.tips(90) }),
};
