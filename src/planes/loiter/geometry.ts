import { makeParametricPlane, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  ...makeParametricPlane({
    fam: 'B',
    land: 0,
    corners: 'top',
    cx: 100,
    r0: 16.5,
    gap: 1.6,
    n: 8,
    kd: 17,
    t: 0,
    kdp: 14,
    di: 12,
  }),
  view: { yaw: -30, pitch: 40 },
  cam: { az: -50, el: 32 },
};
