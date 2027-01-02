import type { PromptGroup } from './prompts';

/**
 * Pure parts of the on-device fold check: pixel preprocessing for MobileCLIP-S0 and zero-shot
 * scoring of an image embedding against precomputed prompt embeddings.
 */

export interface FoldCheckLabels {
  model: string;
  dim: number;
  labels: string[];
  groups: PromptGroup[];
  embeds: number[][];
}

export type FoldCheckReason = 'ok' | 'paper' | 'origami' | 'screen' | 'aircraft' | 'other' | 'duplicate';

export interface FoldCheckResult {
  pass: boolean;
  /** Probability mass on the "paper airplane" prompts (0–1). */
  score: number;
  /** Best-matching prompt and its group. */
  top: string;
  topGroup: PromptGroup;
  reason: FoldCheckReason;
}

/** MobileCLIP-S0 input side (shortest-edge resize + centre crop, no mean/std normalisation). */
export const FOLD_CHECK_INPUT = 256;

/** CLIP logit scale. */
const LOGIT_SCALE = 100;

/** Minimum probability mass on "paper airplane" prompts for a pass (calibrated on test photos). */
export const FOLD_CHECK_THRESHOLD = 0.6;

/**
 * Cosine similarity above which two photos count as the same shot (re-encoded, cropped or
 * resized). Distinct photos of different paper planes measured ≤ 0.92; variants of one photo ≥ 0.97.
 */
export const DUPLICATE_SIMILARITY = 0.95;

export function normalise(v: ArrayLike<number>): Float32Array {
  let n = 0;
  for (let i = 0; i < v.length; i++) n += v[i]! * v[i]!;
  n = Math.sqrt(n) || 1;
  const out = new Float32Array(v.length);
  for (let i = 0; i < v.length; i++) out[i] = v[i]! / n;
  return out;
}

export function cosine(a: ArrayLike<number>, b: ArrayLike<number>): number {
  let s = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < a.length; i++) {
    s += a[i]! * b[i]!;
    na += a[i]! * a[i]!;
    nb += b[i]! * b[i]!;
  }
  return s / (Math.sqrt(na * nb) || 1);
}

/** The other badge whose photo is (nearly) this same shot, if any. */
export function findDuplicate(
  embedding: ArrayLike<number>,
  others: Iterable<[string, ArrayLike<number>]>,
  selfId: string,
  threshold = DUPLICATE_SIMILARITY,
): string | null {
  let best: string | null = null;
  let bestSim = threshold;
  for (const [id, e] of others) {
    if (id === selfId) continue;
    const sim = cosine(embedding, e);
    if (sim >= bestSim) {
      best = id;
      bestSim = sim;
    }
  }
  return best;
}

/** Centre square crop of a w×h image, as source rect for drawImage. */
export function centreCrop(w: number, h: number): { sx: number; sy: number; side: number } {
  const side = Math.min(w, h);
  return { sx: Math.floor((w - side) / 2), sy: Math.floor((h - side) / 2), side };
}

/** RGBA pixels (row-major, already FOLD_CHECK_INPUT²) → CHW float32 in [0, 1]. */
export function rgbaToPixelValues(rgba: ArrayLike<number>, size = FOLD_CHECK_INPUT): Float32Array {
  const n = size * size;
  if (rgba.length < n * 4) throw new Error(`expected ${n * 4} RGBA values, got ${rgba.length}`);
  const out = new Float32Array(3 * n);
  for (let i = 0; i < n; i++) {
    out[i] = rgba[i * 4]! / 255;
    out[n + i] = rgba[i * 4 + 1]! / 255;
    out[2 * n + i] = rgba[i * 4 + 2]! / 255;
  }
  return out;
}

export function classifyEmbedding(
  embedding: ArrayLike<number>,
  L: FoldCheckLabels,
  threshold = FOLD_CHECK_THRESHOLD,
): FoldCheckResult {
  let norm = 0;
  for (let i = 0; i < embedding.length; i++) norm += embedding[i]! * embedding[i]!;
  norm = Math.sqrt(norm) || 1;
  const logits = L.embeds.map((t) => {
    let s = 0;
    for (let i = 0; i < t.length; i++) s += t[i]! * embedding[i]!;
    return (LOGIT_SCALE * s) / norm;
  });
  const m = Math.max(...logits);
  const ex = logits.map((l) => Math.exp(l - m));
  const z = ex.reduce((a, b) => a + b, 0);
  const p = ex.map((x) => x / z);
  let score = 0;
  let top = 0;
  let topNeg = -1;
  for (let i = 0; i < p.length; i++) {
    if (L.groups[i] === 'plane') score += p[i]!;
    if (p[i]! > p[top]!) top = i;
    if (L.groups[i] !== 'plane' && (topNeg < 0 || p[i]! > p[topNeg]!)) topNeg = i;
  }
  const pass = score >= threshold;
  const negGroup = (topNeg >= 0 ? L.groups[topNeg] : 'other') as Exclude<PromptGroup, 'plane'>;
  return {
    pass,
    score,
    top: L.labels[top]!,
    topGroup: L.groups[top]!,
    reason: pass ? 'ok' : negGroup,
  };
}

export const FOLD_CHECK_MESSAGES: Record<FoldCheckReason, string> = {
  ok: '认出来了，是一架折好的纸飞机！',
  paper: '看起来还是一张没折好（或揉成团）的纸。折好后再拍一张吧。',
  origami: '这像是别的折纸作品，不太像纸飞机。',
  screen: '这像是屏幕或图纸。请拍你亲手折好的那架实物。',
  aircraft: '这像是真飞机或玩具飞机。请拍用纸折出来的那架。',
  other: '照片里没认出纸飞机。把它放在干净的背景上，整架拍进画面，光线亮一点再试试。',
  duplicate: '这张照片和你另一枚徽章的照片几乎一样。每架飞机请拍它自己的那张。',
};
