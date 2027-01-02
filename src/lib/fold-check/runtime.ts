import * as ort from 'onnxruntime-web/wasm';
import wasmUrl from 'onnxruntime-web/ort-wasm-simd-threaded.wasm?url';
import { withBase } from '@/lib/url';
import {
  FOLD_CHECK_INPUT,
  centreCrop,
  classifyEmbedding,
  normalise,
  rgbaToPixelValues,
  type FoldCheckLabels,
  type FoldCheckResult,
} from './classify';
import labelsJson from './labels.json';

/**
 * Browser runtime for the fold check: MobileCLIP-S0 vision tower (fp16 weights, ~23 MB) served from this
 * site and run with ONNX Runtime Web (WASM, single thread). The photo never leaves the device.
 */

const LABELS = labelsJson as FoldCheckLabels;
export const FOLD_CHECK_MODEL_BYTES = 22_876_479;

let sessionPromise: Promise<ort.InferenceSession> | null = null;

async function fetchWithProgress(url: string, onProgress?: (frac: number) => void): Promise<Uint8Array> {
  const res = await fetch(url);
  if (!res.ok || !res.body) throw new Error(`模型下载失败（HTTP ${res.status}）`);
  const total = Number(res.headers.get('content-length')) || FOLD_CHECK_MODEL_BYTES;
  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let got = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    got += value.length;
    onProgress?.(Math.min(1, got / total));
  }
  const buf = new Uint8Array(got);
  let o = 0;
  for (const c of chunks) {
    buf.set(c, o);
    o += c.length;
  }
  return buf;
}

/** Load (once) the fold-check model. `onProgress` receives download progress in [0, 1]. */
export function loadFoldChecker(onProgress?: (frac: number) => void): Promise<ort.InferenceSession> {
  if (!sessionPromise) {
    ort.env.wasm.numThreads = 1;
    ort.env.wasm.wasmPaths = { wasm: wasmUrl };
    sessionPromise = fetchWithProgress(
      withBase('/models/mobileclip_s0/vision_model_fp16.onnx'),
      onProgress,
    )
      .then((bytes) => ort.InferenceSession.create(bytes, { executionProviders: ['wasm'] }))
      .catch((err) => {
        sessionPromise = null;
        throw err;
      });
  }
  return sessionPromise;
}

/** Centre-crop and resize any drawable to the model input and return CHW pixel values. */
export function pixelValuesFrom(src: CanvasImageSource & { width: number; height: number }): Float32Array {
  const cv = document.createElement('canvas');
  cv.width = FOLD_CHECK_INPUT;
  cv.height = FOLD_CHECK_INPUT;
  const ctx = cv.getContext('2d', { willReadFrequently: true })!;
  ctx.imageSmoothingQuality = 'high';
  const { sx, sy, side } = centreCrop(src.width, src.height);
  ctx.drawImage(src, sx, sy, side, side, 0, 0, FOLD_CHECK_INPUT, FOLD_CHECK_INPUT);
  return rgbaToPixelValues(ctx.getImageData(0, 0, FOLD_CHECK_INPUT, FOLD_CHECK_INPUT).data);
}

export async function checkFoldPhoto(
  src: CanvasImageSource & { width: number; height: number },
  onProgress?: (frac: number) => void,
): Promise<{ result: FoldCheckResult; embedding: Float32Array }> {
  const session = await loadFoldChecker(onProgress);
  const input = new ort.Tensor('float32', pixelValuesFrom(src), [1, 3, FOLD_CHECK_INPUT, FOLD_CHECK_INPUT]);
  const out = await session.run({ pixel_values: input });
  const emb = out.image_embeds;
  if (!emb) throw new Error('模型没有输出');
  const embedding = normalise(emb.data as Float32Array);
  return { result: classifyEmbedding(embedding, LABELS), embedding };
}
