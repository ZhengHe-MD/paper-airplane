import { FoldKit, H, type FoldDefinition, type Vec2 } from '@/engine/fold';

const oc = H.oc;

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。这两片三角后面还要“请出来”。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '翻面。两条斜边折向中线（连同背面的三角一起折）。',
      view: [['turn', 'v']],
      do: (m) => FoldKit.edgesToCentre(m, [105, 0], [210, 105], [0, 105]),
    },
    {
      text: '从背面把第 2 步的两片三角拉出来，翻到正面摊平，机头变成一个菱形。',
      do: (m) => {
        const flaps: [Vec2, (c: Vec2) => boolean][] = [
          [[0, 0], (c) => c[0] + c[1] < 105],
          [[210, 0], (c) => 210 - c[0] + c[1] < 105],
        ];
        for (const [corner, test] of flaps) {
          const hinge: [Vec2, Vec2] = [
            [105, 0],
            [corner[0], 105],
          ];
          const to: [Vec2, Vec2] = [m.pt(...hinge[0]), m.pt(...hinge[1])];
          const side = Math.sign(m.pt(corner[0], 290)[0] - 105);
          m.swing({
            only: (f) => test(oc(f)),
            hinge,
            to,
            probe: { orig: corner, near: [105 + side * 74, 74] },
          });
        }
      },
    },
    {
      text: '沿菱形的横对角线把机头向下折。',
      do: (m) => m.fold({ a: [0, 74.25], b: [210, 74.25], move: m.pt(105, 0) }),
    },
    { text: '沿中线向后对折（山折）。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。按图示斜线折下机翼，机头两侧的“鳍”留在机身上；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(114, 74.25), m.pt(150, 297)),
    },
  ],
  pose: FoldKit.flyPose({ keel: 14, dihedral: 4 }),
};
