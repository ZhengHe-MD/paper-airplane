import { makeParametricPlane, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  ...makeParametricPlane({
    fam: 'B',
    land: 0,
    corners: 'top',
    cx: 68,
    r0: 15,
    gap: 1.8,
    n: 6,
    kd: 20,
    t: 14,
    kdp: 12,
    di: 10,
  }),
  view: { yaw: -30, pitch: 42 },
};
