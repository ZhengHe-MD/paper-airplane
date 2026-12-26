import { glideSpeedForArea, type CourseContext } from './figures';

export type LiveWidgetName = 'glide' | 'loading' | 'trim';

const f1 = (n: number) => (Math.round(n * 10) / 10).toString();
const svg = (w: number, h: number, label: string, body: string) =>
  `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">${body}</svg>`;
const t = (x: number, y: number, s: string, cls = 'lf-t', anchor = 'middle') =>
  `<text class="${cls}" x="${f1(x)}" y="${f1(y)}" text-anchor="${anchor}">${s}</text>`;
const line = (x1: number, y1: number, x2: number, y2: number, cls = 'lf-soft', w = 1, extra = '') =>
  `<line class="${cls}" x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke-width="${w}"${extra}/>`;
const ground = (y: number, x1 = 10, x2 = 350) => line(x1, y, x2, y, 'lf-soft', 1.2);
const plane = (x: number, y: number, s = 1, rot = 0, cls = 'lf-paper') =>
  `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(rot)}) scale(${s})"><path class="${cls}" stroke-width="${f1(1.2 / s)}" stroke-linejoin="round" d="M26 0 L-24 -9 L-20 0 L-24 5 Z"/><path class="lf-kraft" stroke-width="${f1(1 / s)}" d="M26 0 L-22 -2 L-24 5 Z"/></g>`;

function pointMassFlight(
  bendMm: number,
  V0: number,
  { m = 0.005, S = 0.018, rho = 1.2, CD0 = 0.035, k = 0.272, h0 = 1.6, g = 9.81 } = {},
) {
  const CL = 0.08 + 0.18 * bendMm;
  let x = 0;
  let y = h0;
  let V = V0;
  let gam = 0;
  let tt = 0;
  let loop = false;
  const dt = 0.002;
  const pts: [number, number][] = [[x, y]];
  const q = (v: number) => 0.5 * rho * v * v * S;
  while (y > 0 && tt < 8 && x > -5) {
    const Lf = q(V) * CL;
    const D = q(V) * (CD0 + k * CL * CL);
    V = Math.max(0.3, V + (-D / m - g * Math.sin(gam)) * dt);
    gam += ((Lf / m - g * Math.cos(gam)) / Math.max(V, 0.3)) * dt;
    x += V * Math.cos(gam) * dt;
    y += V * Math.sin(gam) * dt;
    tt += dt;
    if (gam > Math.PI / 2) loop = true;
    if (Math.round(tt / dt) % 10 === 0) pts.push([x, Math.max(0, y)]);
  }
  pts.push([x, Math.max(0, y)]);
  return { pts, x, t: tt, loop, maxH: Math.max(...pts.map((p) => p[1])) };
}

export function mountLiveWidget(el: HTMLElement, name: LiveWidgetName, ctx: CourseContext) {
  if (name === 'glide') {
    el.innerHTML = `
      <div class="lv-ctrl">
        <label for="lv-glide-h">出手高度 <output id="lv-glide-ho"></output></label>
        <input id="lv-glide-h" type="range" min="0.5" max="12" step="0.5" value="1.8">
        <label for="lv-glide-r">滑翔比 <output id="lv-glide-ro"></output></label>
        <input id="lv-glide-r" type="range" min="3" max="10" step="0.5" value="5">
      </div>
      <div class="lv-fig"></div><p class="lv-out" aria-live="polite"></p>`;
    const h = el.querySelector<HTMLInputElement>('#lv-glide-h')!;
    const r = el.querySelector<HTMLInputElement>('#lv-glide-r')!;
    const draw = () => {
      const H = +h.value;
      const R = +r.value;
      const D = H * R;
      el.querySelector('#lv-glide-ho')!.textContent = H.toFixed(1) + ' m';
      el.querySelector('#lv-glide-ro')!.textContent = R.toFixed(1) + ' : 1';
      const xmax = Math.max(12, D * 1.2);
      const k = Math.min(320 / xmax, 120 / H);
      const gy = 150;
      const X = (m: number) => 22 + m * k;
      const Y = (m: number) => gy - m * k;
      const step = [1, 2, 5, 10, 20, 50].find((s2) => 320 / k / s2 <= 7) ?? 50;
      let s = ground(gy, 16, 350);
      for (let m = 0; X(m) <= 344; m += step) {
        s += line(X(m), gy, X(m), gy + 4, 'lf-axis') + t(X(m), gy + 16, m + ' m', 'lf-tm');
      }
      s += line(X(0), gy, X(0), Y(H), 'lf-soft', 1, ' stroke-dasharray="3 3"');
      s += line(X(0), Y(H), X(D), gy, 'lf-blue', 2);
      s += `<circle class="lf-fill" cx="${f1(X(0))}" cy="${f1(Y(H))}" r="3"/><circle class="lf-bluef" cx="${f1(X(D))}" cy="${gy}" r="3.5"/>`;
      s += t(X(D), gy - 10, D.toFixed(1) + ' m', 'lf-t');
      if (X(98.43) < 344) {
        s +=
          line(X(98.43), gy - 30, X(98.43), gy, 'lf-red', 1, ' stroke-dasharray="2 2"') +
          t(X(98.43), gy - 36, '距离纪录 98.43 m', 'lf-tr');
      }
      el.querySelector('.lv-fig')!.innerHTML = svg(
        360,
        172,
        `出手高度 ${H} 米、滑翔比 ${R} 比 1 时，落地距离约 ${D.toFixed(1)} 米`,
        s,
      );
      el.querySelector('.lv-out')!.innerHTML =
        `落地距离 ≈ ${H.toFixed(1)} m × ${R.toFixed(1)} = <b>${D.toFixed(1)} m</b>` +
        (D < 60
          ? '<br><small>按常见的滑翔比 5 算，要滑出 98.43 m 的世界纪录，得从近 20 米高处出发。真正的纪录投掷，靠的是出手时巨大的冲劲和爬升。</small>'
          : '');
    };
    h.addEventListener('input', draw);
    r.addEventListener('input', draw);
    draw();
    return () => {
      h.removeEventListener('input', draw);
      r.removeEventListener('input', draw);
    };
  }

  if (name === 'loading') {
    el.innerHTML = `
      <div class="lv-ctrl">
        <label for="lv-load-a">机翼面积 <output id="lv-load-ao"></output></label>
        <input id="lv-load-a" type="range" min="60" max="360" step="5" value="180">
      </div>
      <div class="lv-fig"></div><p class="lv-out" aria-live="polite"></p>`;
    const a = el.querySelector<HTMLInputElement>('#lv-load-a')!;
    const refs = (
      [
        ['hammer', '锤头'],
        ['nakamura', '中村锁'],
        ['loop', '翻筋斗机'],
      ] as const
    ).map(([id, n]) => ({ n, area: ctx.S[id]!.area }));
    const pace = (v: number) => (v < 1.6 ? '慢走' : v < 2.4 ? '快走' : v < 3.4 ? '小跑' : '跑步');
    const draw = () => {
      const A = +a.value;
      const v = glideSpeedForArea(A);
      el.querySelector('#lv-load-ao')!.textContent = A + ' cm²';
      const X = (ar: number) => 30 + ((ar - 60) / 300) * 300;
      const V = (sp: number) => 130 - ((sp - 1.5) / 3.5) * 110;
      let s = line(30, 130, 330, 130, 'lf-axis') + line(30, 20, 30, 130, 'lf-axis');
      const pts: string[] = [];
      for (let ar = 60; ar <= 360; ar += 5) pts.push(`${f1(X(ar))} ${f1(V(glideSpeedForArea(ar)))}`);
      s += `<path class="lf-blue" fill="none" stroke-width="2" d="M${pts.join('L')}"/>`;
      for (const sp of [2, 3, 4, 5]) {
        s += line(26, V(sp), 30, V(sp), 'lf-axis') + t(22, V(sp) + 4, String(sp), 'lf-tm', 'end');
      }
      for (const ar of [60, 160, 260, 360]) s += t(X(ar), 146, String(ar), 'lf-tm');
      s +=
        t(34, 16, '需要的速度（米/秒）', 'lf-tm', 'start') +
        t(330, 160, '机翼面积（cm²）', 'lf-tm', 'end');
      refs.forEach((r) => {
        s +=
          `<circle class="lf-lc" cx="${f1(X(r.area))}" cy="${f1(V(glideSpeedForArea(r.area)))}" r="3.5" stroke-width="1.4"><title>${r.n}：${r.area.toFixed(0)} cm²</title></circle>` +
          t(X(r.area) + 5, V(glideSpeedForArea(r.area)) - 6, r.n, 'lf-ts', 'start');
      });
      s += `<circle class="lf-fill" cx="${f1(X(A))}" cy="${f1(V(v))}" r="5"/>`;
      el.querySelector('.lv-fig')!.innerHTML = svg(
        360,
        166,
        `机翼面积 ${A} 平方厘米时需要约 ${v.toFixed(1)} 米每秒`,
        s,
      );
      el.querySelector('.lv-out')!.innerHTML = `翼载荷 ${(0.0499 / (A / 1e4)).toFixed(1)} N/m²，需要约 <b>${v.toFixed(1)} m/s</b>（约 ${(v * 3.6).toFixed(0)} km/h，${pace(v)}的速度）`;
    };
    a.addEventListener('input', draw);
    draw();
    return () => a.removeEventListener('input', draw);
  }

  // trim
  el.innerHTML = `
    <div class="lv-ctrl">
      <label for="lv-trim-b">后缘上翘 <output id="lv-trim-bo"></output></label>
      <input id="lv-trim-b" type="range" min="0" max="6" step="0.5" value="1.5">
      <label for="lv-trim-v">出手速度 <output id="lv-trim-vo"></output></label>
      <input id="lv-trim-v" type="range" min="3" max="9" step="0.5" value="5">
    </div>
    <div class="lv-fig"></div><p class="lv-out" aria-live="polite"></p>`;
  const b = el.querySelector<HTMLInputElement>('#lv-trim-b')!;
  const v = el.querySelector<HTMLInputElement>('#lv-trim-v')!;
  const draw = () => {
    const B = +b.value;
    const V0 = +v.value;
    el.querySelector('#lv-trim-bo')!.textContent = B.toFixed(1) + ' mm';
    el.querySelector('#lv-trim-vo')!.textContent = V0.toFixed(1) + ' m/s';
    const r = pointMassFlight(B, V0);
    const k = 24;
    const gy = 150;
    const X = (mx: number) => 30 + mx * k;
    const Y = (my: number) => gy - my * k;
    let s = ground(gy, 20, 350);
    for (let mx = 0; mx <= 12; mx += 2) {
      s += line(X(mx), gy, X(mx), gy + 4, 'lf-axis') + t(X(mx), gy + 16, mx + ' m', 'lf-tm');
    }
    s += `<path class="lf-blue" fill="none" stroke-width="2.2" stroke-linejoin="round" d="M${r.pts.map((p) => `${f1(X(p[0]))} ${f1(Y(p[1]))}`).join('L')}"/>`;
    s += plane(X(0) + 6, Y(1.6), 0.55, 0);
    const verdict = r.loop
      ? '翻了个筋斗'
      : r.x < 5
        ? '一出手就俯冲'
        : B >= 3
          ? '上下起伏（波浪形）'
          : '平滑地滑翔';
    el.querySelector('.lv-fig')!.innerHTML = svg(
      360,
      172,
      `后缘上翘 ${B} 毫米、出手速度 ${V0} 米每秒时，${verdict}，飞行 ${r.x.toFixed(1)} 米`,
      s,
    );
    el.querySelector('.lv-out')!.innerHTML = `<b>${verdict}</b> · 落地距离 ${Math.max(0, r.x).toFixed(1)} m · 滞空 ${r.t.toFixed(1)} s · 最高 ${r.maxH.toFixed(1)} m`;
  };
  b.addEventListener('input', draw);
  v.addEventListener('input', draw);
  draw();
  return () => {
    b.removeEventListener('input', draw);
    v.removeEventListener('input', draw);
  };
}
