import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    {
      text: '把上边向下折 5.5 cm，压平。',
      do: (m) => m.fold({ a: [0, 55], b: [210, 55], move: [105, 10] }),
    },
    {
      text: '再向下对折一次，折线距原顶边 8.5 cm，做出厚实的鹈鹕大嘴前缘。',
      do: (m) => m.fold({ a: [0, 85], b: [210, 85], move: [105, 65] }),
    },
    {
      text: '上方两角小幅斜折（折线从顶边离中线 4.2 cm 处到侧边），保留宽平钝头。',
      do: (m) => {
        m.fold({ a: [63, 85], b: [0, 148], move: [5, 90] });
        m.fold({ a: [147, 85], b: [210, 148], move: [205, 90] });
      },
    },
    { text: '沿中线对折（谷折），所有厚层藏进机腹。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。平行于机腹、离机腹 2.0 cm 折下超大面积机翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 20);
        FoldKit.wings(m, p, q);
      },
    },
    {
      text: '机翼后缘轻轻向上捋起约 14°。',
      do: (m) => FoldKit.elevators(m, [210, 297], [125, 297], 12, 14),
    },
  ],
  pose: FoldKit.flyPose({ keel: 14, dihedral: 9, extra: FoldKit.elev(14) }),
};
