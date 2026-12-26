import type { CourseContext } from './figures';

export type AnimationName =
  | 'forces'
  | 'frames'
  | 'flow'
  | 'stall'
  | 'finite'
  | 'camber'
  | 'glide'
  | 'tunnel'
  | 'cg'
  | 'elevator'
  | 'dihedral'
  | 'yaw'
  | 'turn'
  | 'vortex'
  | 'ring';

export declare const ANIMATION_NAMES: AnimationName[];

export declare function mountAnimation(
  el: HTMLElement,
  name: AnimationName,
  ctx: CourseContext,
): () => void;
