import { FoldKit, H, type FoldDefinition } from '@/engine/fold';

const oc = H.oc;

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把三角机头向下折，折线距顶边 12.8 cm。',
      do: (m) => m.fold({ a: [0, 128], b: [210, 128], move: m.pt(105, 0) }),
    },
    {
      text: '新的上方两角向中线合折，下方露出小锁片。',
      do: (m) => {
        m.fold({ a: [105, 128], b: [0, 233], move: [5, 132] });
        m.fold({ a: [105, 128], b: [210, 233], move: [205, 132] });
      },
    },
    {
      text: '把小锁片向上折起锁死机头。',
      zoom: 2.2,
      do: (m) =>
        m.fold({
          a: [60, 233],
          b: [150, 233],
          move: m.pt(105, 0),
          only: (f) => oc(f)[1] < 128,
        }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。平行于机腹、离机腹 2.0 cm 折下机翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 20);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '翼尖折起 1.4 cm 小翼。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 14);
        FoldKit.winglets(m, a, b, out);
      },
    },
    {
      text: '机翼后缘向上折起 26°，快速平扔时会俯冲加速再猛然昂首跃起。',
      do: (m) => FoldKit.elevators(m, [14, 297], [85, 297], 13, 26),
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 7, extra: FoldKit.tips(90).concat(FoldKit.elev(26)) }),
};
