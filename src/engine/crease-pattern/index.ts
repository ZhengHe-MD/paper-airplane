import type { BuiltFold } from '@/engine/fold';

const K = 72 / 25.4;
const enc = new TextEncoder();

export interface CaptionStrip {
  jpeg: Uint8Array;
  px: [number, number];
  mm: { w: number; h: number };
}

export interface CreasePatternOptions {
  label?: string;
  footerFront?: CaptionStrip;
  footerBack?: CaptionStrip;
}

function pill(s: string[], x: number, y: number, txt: string, size: number) {
  const w = (txt.length * 0.56 + 0.7) * size;
  const h = size * 1.35;
  s.push(
    `1 1 1 rg ${(x - w / 2).toFixed(2)} ${(y - h / 2).toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f`,
  );
  s.push(
    `0.12 0.15 0.21 rg BT /F1 ${size} Tf ${(x - (txt.length * 0.556 * size) / 2).toFixed(2)} ${(y - size * 0.36).toFixed(2)} Td (${txt}) Tj ET`,
  );
}

function pageContent(
  built: BuiltFold,
  mirror: boolean,
  label: string,
  footer?: CaptionStrip,
): string {
  const { W, H } = built.def;
  const X = (x: number) => ((mirror ? W - x : x) * K).toFixed(2);
  const Y = (y: number) => ((H - y) * K).toFixed(2);
  const s: string[] = ['1 J 1 j'];
  const creases = built.final.creases;
  for (const c of creases) {
    const mv = mirror ? (c.mv === 'V' ? 'M' : 'V') : c.mv;
    s.push(
      mv === 'V'
        ? '0.137 0.314 0.659 RG [4.2 2.8] 0 d 0.85 w'
        : '0.784 0.224 0.169 RG [6 1.8 1 1.8 1 1.8] 0 d 0.85 w',
    );
    s.push(`${X(c.p[0])} ${Y(c.p[1])} m ${X(c.q[0])} ${Y(c.q[1])} l S`);
  }
  s.push('[] 0 d');
  const seen: [number, number][] = [];
  for (const c of creases) {
    const len = Math.hypot(c.q[0] - c.p[0], c.q[1] - c.p[1]);
    if (len < 14) continue;
    const mx = (c.p[0] + c.q[0]) / 2;
    const my = (c.p[1] + c.q[1]) / 2;
    if (seen.some(([x, y]) => Math.hypot(x - mx, y - my) < 9)) continue;
    seen.push([mx, my]);
    const x = (mirror ? W - mx : mx) * K;
    const y = (H - my) * K;
    pill(s, x, y, c.steps.slice().sort((a, b) => a - b).join(','), 6.5);
  }
  if (footer) {
    const { w, h } = footer.mm;
    s.push(
      `q ${(w * K).toFixed(2)} 0 0 ${(h * K).toFixed(2)} ${(6 * K).toFixed(2)} ${(5 * K).toFixed(2)} cm /Im1 Do Q`,
    );
  } else {
    const safe = label.replace(/[()\\]/g, '');
    s.push(
      `0.33 0.37 0.45 rg BT /F1 6 Tf ${(6 * K).toFixed(2)} ${(6 * K).toFixed(2)} Td (${safe} - ${mirror ? 'back' : 'front'} - blue dashes: valley, red dash-dot: mountain, numbers: steps - print at 100%) Tj ET`,
    );
  }
  return s.join('\n');
}

export function generateCreasePatternPDF(
  built: BuiltFold,
  { label = 'Paper Airplane', footerFront, footerBack }: CreasePatternOptions = {},
): Uint8Array {
  const { W, H } = built.def;
  const objs: ((string | Uint8Array)[] | null)[] = [];
  const add = (parts: (string | Uint8Array)[] | null) => {
    objs.push(parts);
    return objs.length;
  };
  const catalog = add(null);
  const pages = add(null);
  const font = add(['<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>']);
  const img = (f?: CaptionStrip) =>
    f
      ? add([
          `<< /Type /XObject /Subtype /Image /Width ${f.px[0]} /Height ${f.px[1]} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${f.jpeg.length} >>\nstream\n`,
          f.jpeg,
          '\nendstream',
        ])
      : 0;
  const kids: number[] = [];
  for (const [mirror, foot] of [
    [false, footerFront],
    [true, footerBack],
  ] as const) {
    const im = img(foot);
    const content = pageContent(built, mirror, label, foot);
    const cs = add([
      `<< /Length ${enc.encode(content).length} >>\nstream\n`,
      content,
      '\nendstream',
    ]);
    const res = `/Resources << /Font << /F1 ${font} 0 R >>${im ? ` /XObject << /Im1 ${im} 0 R >>` : ''} >>`;
    kids.push(
      add([
        `<< /Type /Page /Parent ${pages} 0 R /MediaBox [0 0 ${(W * K).toFixed(2)} ${(H * K).toFixed(2)}] ${res} /Contents ${cs} 0 R >>`,
      ]),
    );
  }
  objs[catalog - 1] = [`<< /Type /Catalog /Pages ${pages} 0 R >>`];
  objs[pages - 1] = [
    `<< /Type /Pages /Kids [${kids.map((k) => `${k} 0 R`).join(' ')}] /Count ${kids.length} >>`,
  ];

  const chunks: Uint8Array[] = [];
  let off = 0;
  const push = (x: string | Uint8Array) => {
    const b = typeof x === 'string' ? enc.encode(x) : x;
    chunks.push(b);
    off += b.length;
  };
  push('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  const xref: number[] = [];
  objs.forEach((parts, i) => {
    xref.push(off);
    push(`${i + 1} 0 obj\n`);
    for (const p of parts || []) push(p);
    push('\nendobj\n');
  });
  const xo = off;
  push(`xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`);
  for (const o of xref) push(`${String(o).padStart(10, '0')} 00000 n \n`);
  push(`trailer\n<< /Size ${objs.length + 1} /Root ${catalog} 0 R >>\nstartxref\n${xo}\n%%EOF\n`);
  const out = new Uint8Array(off);
  let p = 0;
  for (const c of chunks) {
    out.set(c, p);
    p += c.length;
  }
  return out;
}

export async function renderCaptionStrip(
  text: string,
  mmW = 150,
  mmH = 4.2,
): Promise<CaptionStrip> {
  const dpmm = 12;
  const c = document.createElement('canvas');
  c.width = Math.round(mmW * dpmm);
  c.height = Math.round(mmH * dpmm);
  const g = c.getContext('2d')!;
  g.fillStyle = '#fff';
  g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = '#525c6c';
  g.font = `${Math.round(mmH * dpmm * 0.62)}px -apple-system, "PingFang SC", "Noto Sans SC", "Microsoft YaHei", sans-serif`;
  g.textBaseline = 'middle';
  g.fillText(text, 2, c.height / 2);
  const w = Math.min(c.width, Math.ceil(g.measureText(text).width) + 6);
  const t = document.createElement('canvas');
  t.width = w;
  t.height = c.height;
  t.getContext('2d')!.drawImage(c, 0, 0);
  const blob = await new Promise<Blob | null>((res) => t.toBlob(res, 'image/jpeg', 0.92));
  if (!blob) throw new Error('Failed to encode caption strip');
  const jpeg = new Uint8Array(await blob.arrayBuffer());
  return { jpeg, px: [w, c.height], mm: { w: w / dpmm, h: mmH } };
}

export async function downloadCreasePatternPDF(
  built: BuiltFold,
  meta: { name: string; en: string },
): Promise<void> {
  const cap = (side: string) =>
    `纸飞机博物馆 · ${meta.name} ${meta.en} · ${side} · 蓝虚线=谷折 红点划线=山折 数字=步骤 · 按 100% 实际大小打印`;
  let footerFront: CaptionStrip | undefined;
  let footerBack: CaptionStrip | undefined;
  try {
    footerFront = await renderCaptionStrip(cap('正面'));
    footerBack = await renderCaptionStrip(cap('背面'));
  } catch {
    // Fall back to ASCII Helvetica caption
  }
  const pdf = generateCreasePatternPDF(built, {
    label: meta.en,
    footerFront,
    footerBack,
  });
  const blob = new Blob([pdf as BlobPart], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `纸飞机-${meta.name}-折痕模板.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
