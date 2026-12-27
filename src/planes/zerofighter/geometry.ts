import { FoldKit, H, type FoldDefinition } from '@/engine/fold';

const oc = H.oc;

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '沿中线山折后展开。', do: (m) => FoldKit.centreCrease(m, 'mountain') },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把上半部分向下折，折线距顶边 13.8 cm，机头尖刚好贴近底边。',
      do: (m) => m.fold({ a: [0, 138], b: [210, 138], move: m.pt(105, 0) }),
    },
    {
      text: '新的左右上角再次折向中线，下方露出一个小三角锁片。',
      do: (m) => {
        m.fold({ a: [105, 138], b: [0, 243], move: [5, 142] });
        m.fold({ a: [105, 138], b: [210, 243], move: [205, 142] });
      },
    },
    {
      text: '把露出的小三角向上翻折压住两片翼片，锁紧机头。',
      zoom: 2.2,
      do: (m) =>
        m.fold({
          a: [60, 243],
          b: [150, 243],
          move: m.pt(105, 0),
          only: (f) => oc(f)[1] < 138,
        }),
    },
    {
      text: '把机头尖向下折 2.2 cm 并压平，做成厚实的平头整流罩。',
      zoom: 1.8,
      do: (m) => m.fold({ a: [0, 160], b: [210, 160], move: m.pt(105, 138) }),
    },
    { text: '沿中线向后对折（山折），锁片和平头折层留在机身外侧。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。平行于机腹、离机腹 1.8 cm 折下宽大机翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 18);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '平行于翼尖外缘折起 1.3 cm 宽小翼。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 13);
        FoldKit.winglets(m, a, b, out);
      },
    },
    {
      text: '两侧机翼后缘轻轻向上捋起约 16° 当升降舵。',
      do: (m) => FoldKit.elevators(m, [13, 297], [87, 297], 12, 16),
    },
  ],
  pose: FoldKit.flyPose({ keel: 10, dihedral: 9, extra: FoldKit.tips(90).concat(FoldKit.elev(16)) }),
};
