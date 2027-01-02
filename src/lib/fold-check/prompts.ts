/**
 * Zero-shot prompts for the on-device fold check (MobileCLIP-S0). This file is the single source of
 * truth: `npm run fold-check:labels` embeds these prompts with the MobileCLIP text tower and writes
 * `labels.json`, so the browser only needs the ~23 MB vision tower.
 *
 * Keep it free of path aliases; the label tool imports it directly.
 */

export type PromptGroup = 'plane' | 'paper' | 'origami' | 'screen' | 'aircraft' | 'other';

export const FOLD_CHECK_PROMPTS: readonly (readonly [string, PromptGroup])[] = [
  ['a photo of a paper airplane', 'plane'],
  ['a photo of a folded paper airplane on a table', 'plane'],
  ['a photo of a hand holding a paper airplane', 'plane'],
  ['a paper plane folded from a sheet of paper', 'plane'],
  ['a photo of a flat sheet of paper', 'paper'],
  ['a photo of a crumpled ball of paper', 'paper'],
  ['a photo of an origami crane', 'origami'],
  ['a photo of an origami boat', 'origami'],
  ['a photo of an origami animal', 'origami'],
  ['a photo of a computer screen showing a diagram', 'screen'],
  ['a black and white line drawing of a paper airplane', 'screen'],
  ['a screenshot of a website', 'screen'],
  ['a photo of a laptop screen', 'screen'],
  ['a photo of a phone screen', 'screen'],
  ['step-by-step folding instructions', 'screen'],
  ['a photo of a passenger jet in the sky', 'aircraft'],
  ['a photo of a plastic toy airplane', 'aircraft'],
  ['a photo of a person', 'other'],
  ['a photo of an animal', 'other'],
  ['a photo of a cup on a desk', 'other'],
  ['a photo of a room', 'other'],
  ['a blank image', 'other'],
];
