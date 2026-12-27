import { FoldKit, type FoldDefinition } from '@/engine/fold';
import { nakamuraBaseSteps } from '../nakamura/geometry';

export const geometry: FoldDefinition = {
  W: 210,
  H: 297,
  steps: nakamuraBaseSteps.concat([
    {
      text: '把两侧机翼后缘各向上翘起约 1.2 cm；要转弯的那一侧（左转就是左翼）翘得更多。',
      note: '只翘起、不要压平：左翼约 45°，右翼约 25°。',
      do: (m) => FoldKit.elevators(m, [0, 297], [70, 297], 12, 45, 25),
    },
  ]),
  pose: FoldKit.flyPose({ keel: 14, dihedral: 6, extra: FoldKit.elev(45, 25) }),
};
