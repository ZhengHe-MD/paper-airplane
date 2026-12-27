import { FoldKit, H, type FoldDefinition } from '@/engine/fold';

const oc = H.oc;
const S = 210;

export const geometry: FoldDefinition = {
  W: S,
  H: S,
  steps: [
    { text: '取一张正方形折纸（21 × 21 cm）。纵向对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把尖头向下折 9.8 cm，尖端落到距底边 1.4 cm 处。',
      do: (m) => m.fold({ a: [0, 98], b: [S, 98], move: m.pt(S / 2, 0) }),
    },
    {
      text: '新的左右上角斜折向中线（顶边各留 1.5 cm），下方露出一个小锁片。',
      do: (m) => {
        m.fold({ a: [90, 98], b: [0, 188], move: [5, 102] });
        m.fold({ a: [120, 98], b: [S, 188], move: [S - 5, 102] });
      },
    },
    {
      text: '把下方露出的小尖角向上翻折，扣住两片折翼。',
      zoom: 2.2,
      do: (m) =>
        m.fold({
          a: [60, 188],
          b: [150, 188],
          move: m.pt(S / 2, 0),
          only: (f) => oc(f)[1] < 98,
        }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。平行于机腹、离机腹 1.6 cm 折下菱形宽翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 16);
        FoldKit.wings(m, p, q);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 7 }),
  view: { yaw: -30, pitch: 44 },
};
