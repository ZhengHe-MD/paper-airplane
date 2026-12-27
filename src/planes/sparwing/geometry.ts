import { makeParametricPlane, type FoldDefinition } from '@/engine/fold';

export const geometry: FoldDefinition = {
  ...makeParametricPlane({
    fam: 'B',
    land: 0,
    corners: 'none',
    cx: 76,
    r0: 20,
    gap: 2,
    n: 8,
    kd: 25,
    t: 0,
    kdp: 9,
    di: 12,
  }),
  view: { yaw: -30, pitch: 40 },
  cam: { az: -50, el: 32 },
};
