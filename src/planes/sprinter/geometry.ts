import { FoldKit, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '把上半部分沿 10.5 cm 线向下对折，形成平整的梯形机身前缘。',
      do: (m) => m.fold({ a: [0, 105], b: [210, 105], move: m.pt(105, 0) }),
    },
    {
      text: '再次把两条新上边斜折向中线，压缩机身长度并加重机头。',
      do: (m) => {
        m.fold({ a: [105, 105], b: [0, 210], move: [5, 110] });
        m.fold({ a: [105, 105], b: [210, 210], move: [205, 110] });
      },
    },
    {
      text: '把机头尖再向内折 2.4 cm 做成冲刺钝鼻。',
      zoom: 1.8,
      do: (m) => m.fold({ a: [0, 129], b: [210, 129], move: m.pt(105, 105) }),
    },
    { text: '沿中线对折（谷折），所有纸层藏在机身内部。', do: (m) => FoldKit.halve(m, 'valley') },
    {
      text: '转成侧视。平行于机腹、离机腹 2.0 cm 折下机翼；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => {
        const [p, q] = FoldKit.keelLine(m, 20);
        FoldKit.wings(m, p, q);
      },
    },
  ],
  pose: FoldKit.flyPose({ keel: 12, dihedral: 5 }),
};
