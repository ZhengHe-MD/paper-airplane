import { describe, it, expect } from 'vitest';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import * as ort from 'onnxruntime-node';
import { AutoProcessor, RawImage, env } from '@huggingface/transformers';
import {
  DUPLICATE_SIMILARITY,
  FOLD_CHECK_INPUT,
  FOLD_CHECK_MESSAGES,
  FOLD_CHECK_THRESHOLD,
  centreCrop,
  classifyEmbedding,
  cosine,
  findDuplicate,
  normalise,
  rgbaToPixelValues,
  type FoldCheckLabels,
} from '@/lib/fold-check/classify';
import { FOLD_CHECK_PROMPTS } from '@/lib/fold-check/prompts';
import labelsJson from '@/lib/fold-check/labels.json';

const LABELS = labelsJson as FoldCheckLabels;
const ROOT = join(__dirname, '..', '..');
const FIXTURES = join(ROOT, 'tests', 'fixtures', 'fold-check');
const MODEL_DIR = join(ROOT, 'public', 'models', 'mobileclip_s0');

describe('Fold check — pure helpers', () => {
  it('keeps labels.json in sync with the prompt list', () => {
    expect(LABELS.labels).toEqual(FOLD_CHECK_PROMPTS.map(([t]) => t));
    expect(LABELS.groups).toEqual(FOLD_CHECK_PROMPTS.map(([, g]) => g));
    expect(LABELS.embeds).toHaveLength(FOLD_CHECK_PROMPTS.length);
    for (const e of LABELS.embeds) {
      expect(e).toHaveLength(LABELS.dim);
      expect(Math.hypot(...e)).toBeCloseTo(1, 3);
    }
    for (const reason of ['ok', 'paper', 'origami', 'screen', 'aircraft', 'other', 'duplicate'] as const) {
      expect(FOLD_CHECK_MESSAGES[reason].length).toBeGreaterThan(5);
    }
  });

  it('centre-crops and converts RGBA to CHW floats', () => {
    expect(centreCrop(400, 300)).toEqual({ sx: 50, sy: 0, side: 300 });
    expect(centreCrop(300, 500)).toEqual({ sx: 0, sy: 100, side: 300 });
    const rgba = new Uint8ClampedArray([255, 0, 51, 255, 0, 255, 102, 255, 0, 0, 0, 0, 255, 255, 255, 255]);
    const px = rgbaToPixelValues(rgba, 2);
    expect(Array.from(px).map((x) => +x.toFixed(2))).toEqual([1, 0, 0, 1, 0, 1, 0, 1, 0.2, 0.4, 0, 1]);
    expect(() => rgbaToPixelValues(new Uint8ClampedArray(8), 2)).toThrow();
    expect(FOLD_CHECK_INPUT).toBe(256);
  });

  it('scores embeddings by probability mass on the paper-airplane prompts', () => {
    const planeIdx = LABELS.groups.indexOf('plane');
    const screenIdx = LABELS.groups.indexOf('screen');
    const asPlane = classifyEmbedding(LABELS.embeds[planeIdx]!, LABELS);
    expect(asPlane.pass).toBe(true);
    expect(asPlane.reason).toBe('ok');
    const asScreen = classifyEmbedding(LABELS.embeds[screenIdx]!.map((x) => x * 3), LABELS);
    expect(asScreen.pass).toBe(false);
    expect(asScreen.reason).toBe('screen');
    expect(FOLD_CHECK_THRESHOLD).toBeGreaterThan(0.5);
  });

  it('spots the same shot reused for another badge', () => {
    const a = normalise([1, 0, 0, 0]);
    const aish = normalise([0.99, 0.08, 0, 0]);
    const b = normalise([0, 1, 0, 0]);
    expect(cosine(a, aish)).toBeGreaterThan(DUPLICATE_SIMILARITY);
    expect(findDuplicate(aish, [['dart', a], ['basic', b]], 'glider')).toBe('dart');
    expect(findDuplicate(aish, [['dart', a]], 'dart')).toBeNull();
    expect(findDuplicate(b, [['dart', a]], 'glider')).toBeNull();
  });
});

describe('Fold check — MobileCLIP-S0 on calibration photos', () => {
  it('passes every folded paper airplane photo and rejects every negative', { timeout: 120000 }, async () => {
    env.allowRemoteModels = false;
    env.localModelPath = join(ROOT, 'public', 'models') + '/';
    const processor = await AutoProcessor.from_pretrained('mobileclip_s0');
    const session = await ort.InferenceSession.create(join(MODEL_DIR, 'vision_model_fp16.onnx'));
    const files = readdirSync(FIXTURES).filter((f) => f.endsWith('.jpg')).sort();
    expect(files.filter((f) => f.startsWith('pos_')).length).toBeGreaterThanOrEqual(8);
    expect(files.filter((f) => f.startsWith('neg_')).length).toBeGreaterThanOrEqual(9);
    const embeds: [string, Float32Array][] = [];
    for (const f of files) {
      const { pixel_values } = await processor(await RawImage.read(join(FIXTURES, f)));
      expect(pixel_values.dims).toEqual([1, 3, FOLD_CHECK_INPUT, FOLD_CHECK_INPUT]);
      const out = await session.run({
        pixel_values: new ort.Tensor('float32', pixel_values.data as Float32Array, pixel_values.dims),
      });
      const emb = normalise(out.image_embeds!.data as Float32Array);
      const r = classifyEmbedding(emb, LABELS);
      expect(r.pass, `${f}: score ${r.score.toFixed(3)} top "${r.top}"`).toBe(f.startsWith('pos_'));
      if (f.startsWith('pos_')) embeds.push([f, emb]);
    }
    // Distinct photos must never be mistaken for the same shot.
    for (const [f, e] of embeds) expect(findDuplicate(e, embeds, f), f).toBeNull();
  });
});
