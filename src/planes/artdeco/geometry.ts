import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 297,
  H: 210,
  steps: [
    { text: '横放 A4 纸，左右对折压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    {
      text: '把上边向下折 2.6 cm，做成宽阔的装饰艺术阶梯前缘第一层。',
      do: (m) => m.fold({ a: [0, 26], b: [297, 26], move: [148.5, 6] }),
    },
    {
      text: '继续向下折两道阶梯折层（距顶边 5.6 cm、9.0 cm），形成三层流线前缘。',
      do: (m) => {
        m.fold({ a: [0, 56], b: [297, 56], move: [148.5, 40], arrow: true });
        m.fold({ a: [0, 90], b: [297, 90], move: [148.5, 74], arrow: false });
      },
    },
    {
      text: '左右前角斜折入内，勾勒出对称几何流线机头。',
      do: (m) => {
        m.fold({ a: [82, 90], b: [0, 172], move: [8, 96] });
        m.fold({ a: [215, 90], b: [297, 172], move: [289, 96] });
      },
    },
    { text: '沿中线对折（谷折），把多层前缘梁夹在机身内部。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。平行于机腹、离机腹 1.8 cm 折下超宽展弦比机翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 18);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '沿翼尖折起 1.5 cm 几何端板。',
      do: (m) => {
        const { a, b, out } = FoldKit.wingtipLine(m, 15);
        FoldKit.winglets(m, a, b, out);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 10, dihedral: 9, extra: FoldKit.tips(90) }),
};
