/**
 * Regenerate `src/lib/fold-check/labels.json`: MobileCLIP-S0 text embeddings for the fold-check
 * prompts. Run after editing `src/lib/fold-check/prompts.ts`:
 *
 *   npm run fold-check:labels
 *
 * Downloads the MobileCLIP-S0 text tower + tokenizer once into `.scratch/mobileclip/` from
 * ModelScope (reachable from mainland China) or Hugging Face (set FOLD_CHECK_HUB=hf).
 */
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { AutoTokenizer, CLIPTextModelWithProjection, env } from '@huggingface/transformers';
import { FOLD_CHECK_PROMPTS } from '../src/lib/fold-check/prompts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CACHE = join(ROOT, '.scratch', 'mobileclip');
const MODEL_DIR = join(CACHE, 'mobileclip');
const HUB =
  process.env.FOLD_CHECK_HUB === 'hf'
    ? 'https://huggingface.co/Xenova/mobileclip_s0/resolve/main'
    : 'https://modelscope.cn/models/Xenova/mobileclip_s0/resolve/master';
const FILES = [
  'config.json',
  'preprocessor_config.json',
  'tokenizer.json',
  'tokenizer_config.json',
  'onnx/text_model.onnx',
];

async function fetchModel() {
  for (const f of FILES) {
    const out = join(MODEL_DIR, f);
    if (existsSync(out)) continue;
    mkdirSync(dirname(out), { recursive: true });
    process.stdout.write(`downloading ${f}… `);
    const res = await fetch(`${HUB}/${f}`);
    if (!res.ok) throw new Error(`${f}: HTTP ${res.status}`);
    writeFileSync(out, Buffer.from(await res.arrayBuffer()));
    console.log('ok');
  }
}

await fetchModel();
env.allowRemoteModels = false;
env.localModelPath = CACHE + '/';

const labels = FOLD_CHECK_PROMPTS.map(([text]) => text);
const groups = FOLD_CHECK_PROMPTS.map(([, g]) => g);
const tokenizer = await AutoTokenizer.from_pretrained('mobileclip');
const model = await CLIPTextModelWithProjection.from_pretrained('mobileclip', { dtype: 'fp32' });
const { text_embeds } = await model(tokenizer(labels, { padding: 'max_length', truncation: true }));
const dim = text_embeds.dims[1] as number;
const data = text_embeds.data as Float32Array;
const embeds = labels.map((_, i) => {
  const v = Array.from(data.slice(i * dim, (i + 1) * dim));
  const n = Math.hypot(...v);
  return v.map((x) => Math.round((x / n) * 1e5) / 1e5);
});

const out = join(ROOT, 'src', 'lib', 'fold-check', 'labels.json');
writeFileSync(out, JSON.stringify({ model: 'mobileclip_s0', dim, labels, groups, embeds }) + '\n');
console.log(`wrote ${labels.length} prompt embeddings (${dim}-d) → ${out}`);
