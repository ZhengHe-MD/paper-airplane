import { FoldKit, H, type FoldDefinition } from '@/engine/fold';

const oc = H.oc;

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: [
    { text: '纵向对折，压出中线后展开。', do: (m) => FoldKit.centreCrease(m) },
    { text: '上方两角折向中线。', do: (m) => FoldKit.cornersToCentre(m) },
    {
      text: '整个上部向下折，像信封一样，尖端离底边留约 1.3 cm。',
      do: (m) => m.fold({ a: [0, 141.75], b: [210, 141.75], move: m.pt(105, 0) }),
    },
    {
      text: '新的两角折向中线，两片翼片的下沿连成一条水平线，下面露出一个小三角。',
      do: (m) => {
        m.fold({ a: [105, 141.75], b: [0, 246.75], move: [0, 145] });
        m.fold({ a: [105, 141.75], b: [210, 246.75], move: [210, 145] });
      },
    },
    {
      text: '把小三角向上折，压住两片翼片（锁扣）。',
      zoom: 1.8,
      do: (m) =>
        m.fold({
          a: [40, 246.75],
          b: [170, 246.75],
          move: m.pt(105, 0),
          only: (f) => oc(f)[1] < 141.75,
        }),
    },
    { text: '沿中线向后对折（山折），锁扣露在机腹外面。', do: (m) => FoldKit.halve(m) },
    {
      text: '转成侧视。把机翼向下折，让机翼上边贴齐机腹；背面同样。',
      view: [['rotate', 90]],
      badges: ['背面同样'],
      do: (m) => FoldKit.wings(m, m.pt(105, 141.75), m.pt(40.69, 297)),
    },
  ],
  pose: FoldKit.flyPose({ keel: 14, dihedral: 6 }),
};
