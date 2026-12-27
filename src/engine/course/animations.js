/* 纸飞机博物馆 · 原理动画
 * Small canvas animations for the lessons. Each spec draws in a fixed "viewBox"
 * (w × h units, 360 wide) and is scaled to the figure's width. Airflow around a
 * wing uses the Joukowski/Kutta potential-flow solution for a thin plate or a
 * circular-arc plate, so upwash, downwash and the faster flow over the top are real;
 * the separated wake in the stall animation is illustrative.
 */
const G = typeof window !== "undefined" ? window : globalThis;

  const COL = { ink: '#1f2735', ink2: '#545f72', soft: '#9aa3b3', blue: '#2350a8', red: '#c8392b', paper: '#fdfcf8', kraft: '#e2bf85', grid: '#dde2e8', sil: '#c9d3e0', silb: '#6f8fc4' };
  const SANS = '-apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Noto Sans SC", "Microsoft YaHei", sans-serif';
  const MONO = '"B612 Mono", ui-monospace, Menlo, monospace';
  const D2R = Math.PI / 180;
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const seg = (t, a, b) => smooth((t - a) / (b - a));
  const lerp = (a, b, k) => a + (b - a) * k;
  const reduce = () => G.matchMedia && G.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ── drawing kit ───────────────────────────────────────
  function kit(g) {
    const K = {
      g,
      text(x, y, s, o = {}) {
        g.save();
        g.globalAlpha = o.alpha ?? 1;
        g.fillStyle = o.color || COL.ink;
        g.font = `${o.weight || 400} ${o.size || 12}px ${o.mono ? MONO : SANS}`;
        g.textAlign = o.align || 'left';
        g.textBaseline = 'alphabetic';
        g.fillText(s, x, y);
        g.restore();
      },
      line(x1, y1, x2, y2, o = {}) {
        g.save();
        g.globalAlpha = o.alpha ?? 1;
        g.strokeStyle = o.color || COL.soft; g.lineWidth = o.width || 1; g.lineCap = 'round';
        if (o.dash) g.setLineDash(o.dash);
        g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
        g.restore();
      },
      arrow(x1, y1, x2, y2, o = {}) {
        const len = Math.hypot(x2 - x1, y2 - y1);
        if (len < 1) return;
        const a = Math.atan2(y2 - y1, x2 - x1), h = Math.min(o.head || 7, len * 0.6);
        g.save();
        g.globalAlpha = o.alpha ?? 1;
        g.strokeStyle = g.fillStyle = o.color || COL.ink; g.lineWidth = o.width || 1.8; g.lineCap = 'round';
        if (o.dash) g.setLineDash(o.dash);
        g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2 - Math.cos(a) * h * 0.6, y2 - Math.sin(a) * h * 0.6); g.stroke();
        g.setLineDash([]);
        g.beginPath(); g.moveTo(x2, y2);
        g.lineTo(x2 - h * Math.cos(a - 0.42), y2 - h * Math.sin(a - 0.42));
        g.lineTo(x2 - h * Math.cos(a + 0.42), y2 - h * Math.sin(a + 0.42));
        g.closePath(); g.fill();
        g.restore();
      },
      // arc with an arrowhead at the end angle (radians, screen convention)
      arcArrow(cx, cy, r, a0, a1, o = {}) {
        g.save();
        g.globalAlpha = o.alpha ?? 1;
        g.strokeStyle = g.fillStyle = o.color || COL.ink; g.lineWidth = o.width || 1.5;
        g.beginPath(); g.arc(cx, cy, r, a0, a1, a1 < a0); g.stroke();
        const ex = cx + r * Math.cos(a1), ey = cy + r * Math.sin(a1);
        const tang = a1 + (a1 < a0 ? -Math.PI / 2 : Math.PI / 2);
        const h = 7;
        g.beginPath(); g.moveTo(ex + Math.cos(tang) * 2, ey + Math.sin(tang) * 2);
        g.lineTo(ex - h * Math.cos(tang - 0.45), ey - h * Math.sin(tang - 0.45));
        g.lineTo(ex - h * Math.cos(tang + 0.45), ey - h * Math.sin(tang + 0.45));
        g.closePath(); g.fill();
        g.restore();
      },
      // side view of a paper plane, nose along +x of its own frame
      plane(x, y, s = 1, rotDeg = 0, alpha = 1) {
        g.save();
        g.globalAlpha = alpha;
        g.translate(x, y); g.rotate(rotDeg * D2R); g.scale(s, s);
        g.lineJoin = 'round'; g.lineWidth = 1.2 / s; g.strokeStyle = COL.ink;
        g.fillStyle = COL.paper;
        g.beginPath(); g.moveTo(26, 0); g.lineTo(-24, -9); g.lineTo(-20, 0); g.lineTo(-24, 5); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = COL.kraft;
        g.beginPath(); g.moveTo(26, 0); g.lineTo(-22, -2); g.lineTo(-24, 5); g.closePath(); g.fill(); g.stroke();
        g.restore();
      },
      // front view: V wings (dihedral in px) and a short keel, rolled by rollDeg
      front(x, y, rollDeg = 0, span = 70, dih = 14, alpha = 1) {
        g.save();
        g.globalAlpha = alpha;
        g.translate(x, y); g.rotate(rollDeg * D2R);
        g.lineJoin = 'round'; g.lineWidth = 1.4; g.strokeStyle = COL.ink;
        g.fillStyle = COL.paper;
        g.beginPath(); g.moveTo(-span, -dih); g.lineTo(0, 0); g.lineTo(span, -dih); g.lineTo(span, -dih + 4); g.lineTo(0, 4); g.lineTo(-span, -dih + 4); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = COL.kraft;
        g.beginPath(); g.moveTo(-3, 2); g.lineTo(0, 28); g.lineTo(3, 2); g.closePath(); g.fill(); g.stroke();
        g.restore();
      },
      cg(x, y, r = 4.5) {
        g.save();
        g.fillStyle = COL.paper; g.strokeStyle = COL.ink; g.lineWidth = 1.3;
        g.beginPath(); g.arc(x, y, r, 0, 2 * Math.PI); g.fill(); g.stroke();
        g.lineWidth = 1.1;
        g.beginPath(); g.moveTo(x - r, y); g.lineTo(x + r, y); g.moveTo(x, y - r); g.lineTo(x, y + r); g.stroke();
        g.restore();
      },
      ring(x, y, r = 4, color = COL.blue) {
        g.save();
        g.fillStyle = COL.paper; g.strokeStyle = color; g.lineWidth = 1.8;
        g.beginPath(); g.arc(x, y, r, 0, 2 * Math.PI); g.fill(); g.stroke();
        g.restore();
      },
      // which way the plane flies, and so which way the air meets it (right-aligned at x)
      flightKey(x, y) {
        K.text(x, y, '飞行方向 →', { size: 11, weight: 600, align: 'right' });
        K.text(x - 72, y, '← 迎面气流', { size: 11, weight: 600, color: COL.blue, align: 'right' });
      },
      // a caption chip in the corner that changes with the stage of the story
      stage(s, x = 10, y = 20, alpha = 1) { K.text(x, y, s, { size: 12.5, weight: 600, color: COL.ink, alpha }); },
    };
    return K;
  }

  // ── particles ─────────────────────────────────────────
  function particles({ n, spawn, vel, bounds, life = 99, trail = 9, width = 1.3, color }) {
    const P = [];
    const make = (first) => { const [x, y] = spawn(first); return { x, y, age: first ? Math.random() * life : 0, hist: [[x, y]], spd: 1 }; };
    for (let i = 0; i < n; i++) P.push(make(true));
    const out = (p) => p.x < bounds[0] - 20 || p.x > bounds[2] + 20 || p.y < bounds[1] - 20 || p.y > bounds[3] + 20;
    return {
      P,
      step(dt, t) {
        const sub = 2, h = dt / sub;
        for (let i = 0; i < P.length; i++) {
          let p = P[i], dead = false;
          for (let k = 0; k < sub && !dead; k++) {
            const v1 = vel(p.x, p.y, t, p);
            if (!v1) { dead = true; break; }
            const v2 = vel(p.x + v1[0] * h / 2, p.y + v1[1] * h / 2, t, p);
            if (!v2) { dead = true; break; }
            p.x += v2[0] * h; p.y += v2[1] * h;
            p.spd = Math.hypot(v2[0], v2[1]);
          }
          p.age += dt;
          if (dead || out(p) || p.age > life) { P[i] = make(false); continue; }
          p.hist.push([p.x, p.y]);
          if (p.hist.length > trail) p.hist.shift();
        }
      },
      draw(g) {
        g.save();
        g.lineWidth = width; g.lineCap = 'round'; g.lineJoin = 'round';
        for (const p of P) {
          if (p.hist.length < 2) continue;
          const fade = Math.min(1, p.age / 0.4) * (life < 99 ? Math.min(1, (life - p.age) / 0.5) : 1);
          g.globalAlpha = 0.85 * fade;
          g.strokeStyle = color ? color(p) : COL.blue;
          g.beginPath();
          g.moveTo(p.hist[0][0], p.hist[0][1]);
          for (let j = 1; j < p.hist.length; j++) g.lineTo(p.hist[j][0], p.hist[j][1]);
          g.stroke();
        }
        g.restore();
      },
    };
  }
  // slow → pale blue, fast → deep blue
  const speedColor = (u0) => (p) => {
    const k = clamp((p.spd / u0 - 0.55) / 1.1);
    const c0 = [169, 190, 228], c1 = [18, 44, 110];
    return `rgb(${c0.map((c, i) => Math.round(lerp(c, c1[i], k))).join(',')})`;
  };

  // ── potential flow round a thin plate / circular-arc plate (Joukowski + Kutta) ──
  const C = {
    add: (a, b) => [a[0] + b[0], a[1] + b[1]],
    sub: (a, b) => [a[0] - b[0], a[1] - b[1]],
    mul: (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]],
    div: (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; },
    sqrt: (a) => { const r = Math.hypot(a[0], a[1]); return [Math.sqrt((r + a[0]) / 2), (a[1] < 0 ? -1 : 1) * Math.sqrt(Math.max(0, (r - a[0]) / 2))]; },
    abs: (a) => Math.hypot(a[0], a[1]),
  };
  /**
   * A wing section of chord 4 (from x=-2 to 2) with camber m, meeting a unit
   * stream at angle alpha. Returns velocity(x, y) in the wing's own frame (y up).
   * gamma scales the Kutta circulation (1 = attached flow; <1 = stalled).
   */
  function foil(alpha, m = 0, gamma = 1) {
    const a = 1, c0 = [0, m], R = Math.hypot(a, m), beta = Math.atan2(m, a);
    const Gm = 4 * Math.PI * R * Math.sin(alpha + beta) * gamma;
    const eA = [Math.cos(alpha), Math.sin(alpha)], eAm = [Math.cos(alpha), -Math.sin(alpha)];
    return (x, y) => {
      const z = [x, y];
      const s = C.sqrt(C.sub(C.mul(z, z), [4 * a * a, 0]));
      let zeta = C.mul(C.add(z, s), [0.5, 0]);
      if (C.abs(C.sub(zeta, c0)) < R) zeta = C.mul(C.sub(z, s), [0.5, 0]);
      const d = C.sub(zeta, c0);
      const dW = C.add(C.sub(eAm, C.div(C.mul([R * R, 0], eA), C.mul(d, d))), C.div([0, Gm / (2 * Math.PI)], d));
      const dz = C.sub([1, 0], C.div([a * a, 0], C.mul(zeta, zeta)));
      const w = C.div(dW, dz); // u − i v
      return [w[0], -w[1]];
    };
  }
  // camber line of the circular-arc plate (height 2m at mid-chord; parabola is close enough)
  const arcY = (x, m) => (m ? 2 * m * (1 - (x * x) / 4) : 0);
  /**
   * Stream particles past a wing drawn at (cx, cy) with `scale` px per unit,
   * pitched nose-up by alpha(t) (degrees). The free stream flows left → right.
   */
  function wingFlow({ cx, cy, scale, U = 70, m = 0, alphaDeg, gamma = () => 1, extra, n = 150, box, trail = 9 }) {
    const toWing = (X, Y, al) => { // screen → wing frame (y up), rotating by +alpha
      const x = (X - cx) / scale, y = -(Y - cy) / scale;
      const c = Math.cos(al), s = Math.sin(al);
      return [x * c - y * s, x * s + y * c];
    };
    let cache = { t: -1 };
    const field = (t) => {
      if (cache.t !== t) { const al = alphaDeg(t) * D2R; cache = { t, al, f: foil(al, m, gamma(t)) }; }
      return cache;
    };
    const P = particles({
      n, box, bounds: box, trail,
      spawn: (first) => [first ? box[0] + Math.random() * (box[2] - box[0]) : box[0] - Math.random() * 10, box[1] + Math.random() * (box[3] - box[1])],
      vel: (X, Y, t, p) => {
        const { al, f } = field(t);
        const [x, y] = toWing(X, Y, al);
        // inside the thin plate's shadow: drop and respawn (numerical crossing)
        if (Math.abs(x) < 2 && Math.abs(y - arcY(x, m)) < 0.035) return null;
        let [u, v] = f(x, y);
        const sp = Math.hypot(u, v);
        if (sp > 2.6) { u *= 2.6 / sp; v *= 2.6 / sp; }
        // back to screen: rotate by −alpha, flip y
        const c = Math.cos(-al), s = Math.sin(-al);
        let vx = (u * c - v * s) * U, vy = -(u * s + v * c) * U;
        if (extra) { const e = extra(X, Y, t); vx += e[0]; vy += e[1]; }
        // remember which side of the plate we were on, to catch jumps across it
        const side = Math.sign(y - arcY(x, m));
        if (Math.abs(x) < 2 && p.side && side && side !== p.side) return null;
        p.side = Math.abs(x) < 2.2 ? side : 0;
        return [vx, vy];
      },
      color: speedColor(U),
    });
    return {
      P,
      drawWing(K, t) {
        const al = alphaDeg(t) * D2R, g = K.g;
        g.save();
        g.translate(cx, cy); g.rotate(al); // leading edge (left) up
        g.lineCap = 'round';
        g.strokeStyle = COL.ink; g.lineWidth = 6;
        g.beginPath();
        for (let i = 0; i <= 40; i++) { const x = -2 + (4 * i) / 40; const y = arcY(x, m); if (i) g.lineTo(x * scale, -y * scale); else g.moveTo(x * scale, -y * scale); }
        g.stroke();
        g.strokeStyle = COL.kraft; g.lineWidth = 3.4;
        g.stroke();
        g.restore();
      },
    };
  }

  // The flow solver works with air moving left → right. Every plane on this site
  // flies to the right, so airflow scenes are drawn mirrored: the wing's leading edge
  // faces right and the air arrives from the right, as it does for a plane flying right.
  const mirror = (g, x0, x1, fn) => { g.save(); g.translate(x0 + x1, 0); g.scale(-1, 1); fn(); g.restore(); };

  // ── the animations ────────────────────────────────────
  const A = {};

  // 02 · the same flight seen from the ground and from the plane
  A.frames = () => {
    const v = 84, top = 64, bot = 176, planeX = (t) => -40 + v * t;
    const dots = [];
    for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) dots.push([12 + i * 23 + (j % 2) * 11, j * 16 - 24]);
    const dw = (behind, dy) => (Math.abs(dy) < 30 ? 7 * smooth(behind / 50) * (1 - Math.abs(dy) / 30) : 0);
    return {
      w: 360, h: 236, dur: 5.4, still: 2.4,
      label: '动画：上半部分站在地上看，空气几乎不动，飞机向右飞；下半部分跟着飞机看，飞机不动，空气从前方迎面吹来',
      draw(K, t) {
        const g = K.g;
        // ground view: still air, plane moving right
        K.text(10, 18, '站在地上看', { size: 12.5, weight: 600 });
        K.text(352, 18, '空气几乎不动，飞机向右冲', { size: 11, color: COL.ink2, align: 'right' });
        const px = planeX(t);
        g.save(); g.fillStyle = COL.blue;
        for (const [x, oy] of dots) {
          const y = top + oy;
          const d = dw(px - 20 - x, y - top);
          g.globalAlpha = 0.55; g.beginPath(); g.arc(x, y + d, 1.8, 0, 2 * Math.PI); g.fill();
        }
        g.restore();
        K.plane(px, top, 1.1, 0);
        K.arrow(px - 10, top - 20, px + 26, top - 20, { color: COL.ink, width: 1.6 });
        K.line(0, 116, 360, 116, { color: COL.grid });
        // plane's view: plane still, air streaming at it from the front
        K.text(10, 134, '跟着飞机看（就像风洞）', { size: 12.5, weight: 600 });
        K.text(352, 134, '飞机不动，空气迎面吹来', { size: 11, color: COL.ink2, align: 'right' });
        const cx = 190;
        g.save(); g.fillStyle = COL.blue;
        for (const [x0, oy] of dots) {
          let x = (((x0 - v * t) % 368) + 368) % 368 - 4;
          const y = bot + oy;
          const d = dw(cx - 20 - x, y - bot);
          g.globalAlpha = 0.55; g.beginPath(); g.arc(x, y + d, 1.8, 0, 2 * Math.PI); g.fill();
        }
        g.restore();
        K.plane(cx, bot, 1.1, 0);
        K.arrow(300, bot - 24, 250, bot - 24, { color: COL.blue, width: 1.8 });
        K.text(302, bot - 20, '相对气流', { size: 11, color: COL.blue });
      },
    };
  };

  // 01 · thrust only at the throw, then a steady glide where gravity's slope component balances drag
  A.forces = () => {
    const gam = Math.atan(1 / 5), W = 70;
    const x0 = 128, y0 = 58, x1 = 296;
    const pos = (t) => {
      if (t < 1) { const k = smooth(t); return [lerp(92, x0, k), y0, 0]; }
      const k = clamp((t - 1) / 5.6);
      const x = lerp(x0, x1, k);
      return [x, y0 + (x - x0) * Math.tan(gam), gam];
    };
    return {
      w: 360, h: 214, dur: 8, still: 5,
      label: '动画：出手时有推力，离手后只剩升力、阻力和重力；重力沿斜坡的分量抵消阻力',
      draw(K, t) {
        const fade = 1 - seg(t, 7.4, 8);
        K.line(8, 184, 352, 184, { color: COL.soft, width: 1.2 });
        K.line(x0, y0, 352, y0 + (352 - x0) * Math.tan(gam), { dash: [5, 4], alpha: 0.7 * fade });
        const [x, y, ang] = pos(t);
        K.plane(x, y, 1.15, ang / D2R, fade);
        const cgx = x - 4, cgy = y + 1;
        if (t < 1.05) {
          K.arrow(x - 70, y, x - 32, y, { color: COL.ink, dash: [4, 3], alpha: 1 - seg(t, 0.8, 1.05) });
          K.text(x - 72, y - 12, '推力（手）', { size: 11, color: COL.ink2, alpha: 1 - seg(t, 0.8, 1.05) });
        }
        const show = seg(t, 1.1, 1.6) * fade;
        if (show > 0) {
          const c = Math.cos(gam), s = Math.sin(gam);
          // lift ⟂ path (up-forward), drag along −path, weight down
          K.arrow(cgx, cgy - 4, cgx + s * W * c, cgy - 4 - c * W * c, { color: COL.blue, alpha: show });
          K.text(cgx + s * W * c + 6, cgy - c * W * c + 4, '升力', { size: 12, alpha: show });
          K.arrow(cgx - 26, cgy - 5, cgx - 26 - c * W * s, cgy - 5 - s * W * s, { color: COL.red, alpha: show });
          K.text(cgx - 44, cgy - 16, '阻力', { size: 12, align: 'right', alpha: show });
          K.arrow(cgx, cgy + 5, cgx, cgy + 5 + W, { color: COL.ink, alpha: show });
          K.text(cgx + 6, cgy + W, '重力', { size: 12, alpha: show });
          // gravity split into along-path and across-path parts
          const d = seg(t, 3.6, 4.4) * fade;
          if (d > 0) {
            const gx = cgx, gy = cgy + 5;
            K.arrow(gx, gy, gx + c * W * s, gy + s * W * s, { color: COL.red, dash: [3, 3], alpha: d, width: 1.5 });
            K.arrow(gx, gy, gx - s * W * c, gy + c * W * c, { color: COL.blue, dash: [3, 3], alpha: d, width: 1.5 });
            K.text(352, 204, '红虚线：沿坡向前的分力 = 阻力', { size: 11, color: COL.red, align: 'right', alpha: d });
            K.text(10, 204, '蓝虚线：垂直坡面的分力 = 升力', { size: 11, color: COL.blue, alpha: d });
          }
        }
        K.stage(t < 1.05 ? '① 出手：手给了它推力' : t < 3.6 ? '② 离手：只剩升力、阻力、重力' : '③ 重力沿坡的分力向前，正好抵消阻力', 10, 20, fade);
      },
    };
  };

  // 02a · air pushed down: potential flow round a plate at 8°, coloured by speed
  A.flow = () => {
    const box = [0, 0, 360, 210];
    const F = wingFlow({ cx: 175, cy: 106, scale: 34, alphaDeg: () => 8, n: 170, box, trail: 16 });
    return {
      w: 360, h: 210, warm: 3,
      label: '动画：气流经过倾斜的平板，上表面流得快、下表面流得慢，平板后方的空气被推向下方',
      step: (st, dt, t) => F.P.step(dt, t),
      draw(K, t) {
        mirror(K.g, 0, 360, () => { F.P.draw(K.g); F.drawWing(K, t); });
        // lift acts about a quarter of the way back from the leading edge
        K.arrow(217, 96, 217, 36, { color: COL.ink, width: 2.2 });
        K.text(224, 44, '升力', { size: 13, weight: 600 });
        K.flightKey(352, 18);
        K.text(8, 44, '上表面：流得快 → 气压低', { size: 11.5, color: COL.ink });
        K.text(352, 186, '下表面：流得慢 → 气压高', { size: 11.5, color: COL.ink, align: 'right' });
        K.arrow(98, 124, 60, 150, { color: COL.red, width: 1.8 });
        K.text(58, 166, '空气被推向下', { size: 11.5, color: COL.red });
        K.text(8, 204, '线条越深 = 流得越快', { size: 10, color: COL.ink2, mono: true });
      },
    };
  };

  // 02b · raising the angle of attack until the flow breaks away (stall)
  A.stall = () => {
    const alphaOf = (t) => (t < 7 ? (18 * t) / 7 : t < 8.6 ? 18 : 18 * (1 - smooth((t - 8.6) / 1.4)));
    const cl = (a) => (a <= 12 ? a / 12 : a <= 15 ? 1 - (0.4 * (a - 12)) / 3 : 0.6);
    const gammaOf = (t) => { const a = alphaOf(t); return a < 0.5 ? 1 : (cl(a) * Math.sin(12 * D2R)) / Math.sin(a * D2R); };
    const cx = 150, cy = 118, scale = 30;
    const eddies = [];
    let spawnT = 0;
    const extra = (X, Y) => {
      let vx = 0, vy = 0;
      for (const e of eddies) {
        const dx = X - e.x, dy = Y - e.y, r2 = dx * dx + dy * dy, rc = 11;
        const f = e.s / (2 * Math.PI) / Math.max(r2, rc * rc);
        vx += -dy * f; vy += dx * f;
      }
      return [vx, vy];
    };
    const box = [0, 0, 360, 220];
    const F = wingFlow({ cx, cy, scale, alphaDeg: alphaOf, gamma: gammaOf, extra, n: 170, box, trail: 14 });
    return {
      w: 360, h: 222, dur: 10, still: 5, warm: 2,
      label: '动画：迎角从 0 度增大到 18 度，升力先变大，超过约 13 度后气流脱离上表面，升力骤降，这就是失速',
      step(st, dt, t) {
        const a = alphaOf(t);
        // shed eddies from the leading edge while stalled; they drift downstream
        spawnT += dt;
        if (a > 13 && spawnT > 0.22) {
          spawnT = 0;
          const al = a * D2R;
          const lx = -1.7, ly = 0.35;
          const X = cx + (lx * Math.cos(al) + ly * Math.sin(al)) * scale, Y = cy - (-lx * Math.sin(al) + ly * Math.cos(al)) * scale;
          eddies.push({ x: X, y: Y, s: -(1400 + Math.random() * 900) * clamp((a - 13) / 3) });
        }
        for (const e of eddies) { e.x += 38 * dt; e.y += 4 * dt; e.s *= 1 - 0.25 * dt; }
        while (eddies.length && eddies[0].x > 380) eddies.shift();
        if (a < 12) eddies.length = 0;
        F.P.step(dt, t);
      },
      reset() { eddies.length = 0; },
      draw(K, t) {
        const a = alphaOf(t), stalled = a > 13;
        mirror(K.g, 0, 360, () => { F.P.draw(K.g); F.drawWing(K, t); });
        const L = 76 * cl(a), lx = 360 - cx;
        K.arrow(lx, cy - 8, lx, cy - 8 - L, { color: stalled ? COL.red : COL.ink, width: 2.2 });
        K.text(lx + 7, cy - 12 - L, '升力', { size: 12.5, weight: 600, color: stalled ? COL.red : COL.ink });
        K.flightKey(352, 18);
        K.text(10, 196, `迎角 ${a.toFixed(0)}°`, { size: 15, weight: 700, mono: true });
        K.text(10, 213, stalled ? '失速：气流从上表面脱开，升力骤降' : a > 1 ? '迎角越大，推下去的空气越多，升力越大' : '平着：几乎不推动空气', { size: 11.5, color: stalled ? COL.red : COL.ink2 });
        // mini chart: lift vs angle, with a moving dot
        const gx = 14, gy = 14, gw = 88, gh = 56, X = (d) => gx + (d / 18) * gw, Y = (c) => gy + gh - c * gh;
        const g = K.g;
        g.save();
        g.strokeStyle = COL.soft; g.lineWidth = 1;
        g.beginPath(); g.moveTo(gx, gy); g.lineTo(gx, gy + gh); g.lineTo(gx + gw, gy + gh); g.stroke();
        g.strokeStyle = COL.blue; g.lineWidth = 1.6; g.beginPath();
        for (let d = 0; d <= 18; d += 0.5) { const px = X(d), py = Y(cl(d)); if (d) g.lineTo(px, py); else g.moveTo(px, py); }
        g.stroke();
        g.fillStyle = stalled ? COL.red : COL.ink; g.beginPath(); g.arc(X(a), Y(cl(a)), 3.5, 0, 2 * Math.PI); g.fill();
        g.restore();
        K.text(gx + gw, gy + gh + 12, '迎角 →', { size: 9.5, color: COL.ink2, align: 'right', mono: true });
        K.text(gx + 3, gy + 8, '升力', { size: 9.5, color: COL.ink2, mono: true });
      },
    };
  };

  // 02d · why short wings stall later: tip-vortex downwash lowers the angle each slice really meets
  A.finite = () => {
    const alphaOf = (t) => (t < 6.5 ? (28 * t) / 6.5 : t < 8 ? 28 : 28 * (1 - smooth((t - 8) / 1)));
    // share of the geometric angle a slice actually feels (finite-wing estimate, Helmbold)
    const kOf = (A) => A / (2 + Math.sqrt(A * A + 4));
    const wings = [
      { ox: 0, name: '细长机翼', sub: '展弦比 6', A: 6, plan: [104, 14] },
      { ox: 180, name: '短粗机翼', sub: '展弦比 1.5，像纸飞机', A: 1.5, plan: [52, 34] },
    ].map((w) => ({ ...w, k: kOf(w.A) }));
    const STALL = 12;
    return {
      w: 360, h: 250, dur: 9, still: 5.4,
      label: '动画：细长机翼和短粗机翼一起抬高到 28 度。短粗机翼的翼尖涡把迎面气流往下带得更多，它实际感受到的迎角小得多，所以细长机翼先失速',
      draw(K, t) {
        const g = K.g, a = alphaOf(t);
        K.text(180, 18, `两只机翼都抬高 ${a.toFixed(0)}°（相对远处的气流）`, { size: 12.5, weight: 600, align: 'center' });
        K.line(180, 28, 180, 244, { color: COL.grid });
        for (const w of wings) {
          const eff = a * w.k, down = a - eff, stalled = eff > STALL;
          const cx = w.ox + 92, cy = 132, half = 34;
          // top-view icon with its tip vortices
          const [pw, ph] = w.plan, px = w.ox + 90 - pw / 2, py = 44;
          g.save(); g.fillStyle = COL.paper; g.strokeStyle = COL.ink; g.lineWidth = 1.2;
          g.fillRect(px, py, pw, ph); g.strokeRect(px, py, pw, ph); g.restore();
          for (const tx of [px, px + pw]) { g.save(); g.strokeStyle = COL.red; g.lineWidth = 1.2; g.beginPath(); g.arc(tx, py + ph / 2, 6, 0, 1.6 * Math.PI); g.stroke(); g.restore(); }
          K.text(w.ox + 90, 96, w.name, { size: 11.5, weight: 600, align: 'center' });
          K.text(w.ox + 90, 109, w.sub, { size: 10, color: COL.ink2, align: 'center' });
          // the direction of the air far ahead: level
          K.line(cx - 72, cy, w.ox + 176, cy, { color: COL.soft, width: 1, dash: [2, 3] });
          K.text(w.ox + 176, cy + 13, '远处气流', { size: 9.5, color: COL.ink2, align: 'right' });
          // air arriving at the wing: tilted down by the tip vortices
          const dr = down * D2R;
          g.save(); g.setLineDash([4, 3]); g.strokeStyle = COL.blue; g.lineWidth = 1.1;
          g.beginPath(); g.moveTo(cx + 80 * Math.cos(dr), cy - 80 * Math.sin(dr)); g.lineTo(cx - 70 * Math.cos(dr), cy + 70 * Math.sin(dr)); g.stroke(); g.restore();
          K.arrow(cx + 78 * Math.cos(dr), cy - 78 * Math.sin(dr), cx + 48 * Math.cos(dr), cy - 48 * Math.sin(dr), { color: COL.blue, width: 2 });
          K.text(w.ox + 8, cy + 36, '机翼跟前的气流', { size: 9.5, color: COL.blue });
          K.text(w.ox + 8, cy + 48, '（被往下带）', { size: 9.5, color: COL.blue });
          // the slice, leading edge on the right, raised by the geometric angle
          const ar = a * D2R;
          g.save(); g.lineCap = 'round';
          g.strokeStyle = COL.ink; g.lineWidth = 6;
          g.beginPath(); g.moveTo(cx - half * Math.cos(ar), cy + half * Math.sin(ar)); g.lineTo(cx + half * Math.cos(ar), cy - half * Math.sin(ar)); g.stroke();
          g.strokeStyle = COL.kraft; g.lineWidth = 3.4; g.stroke();
          g.restore();
          // the angle the slice really meets
          if (eff > 0.5) {
            g.save(); g.strokeStyle = stalled ? COL.red : COL.blue; g.lineWidth = 1.6;
            g.beginPath(); g.arc(cx, cy, half + 14, -ar, -dr); g.stroke(); g.restore();
          }
          if (stalled) {
            for (let i = 0; i < 3; i++) {
              const ph = (t * 1.4 + i / 3) % 1, sx = cx + 10 - ph * 60, sy = cy - 24 - i * 5 - ph * 6;
              g.save(); g.strokeStyle = COL.red; g.globalAlpha = 1 - ph; g.lineWidth = 1.2;
              g.beginPath(); g.arc(sx, sy, 5 + ph * 4, 0, 1.7 * Math.PI); g.stroke(); g.restore();
            }
          }
          // readouts
          const by = 206, bx = w.ox + 16, bw = 150, sc = bw / 24;
          K.text(bx, by - 8, `被往下带 ${down.toFixed(0)}° → 实际迎角 ${eff.toFixed(0)}°`, { size: 11, color: stalled ? COL.red : COL.ink });
          g.save(); g.fillStyle = COL.grid; g.fillRect(bx, by, bw, 7);
          g.fillStyle = stalled ? COL.red : COL.blue; g.fillRect(bx, by, Math.min(bw, eff * sc), 7);
          g.strokeStyle = COL.red; g.lineWidth = 1.4; g.beginPath(); g.moveTo(bx + STALL * sc, by - 3); g.lineTo(bx + STALL * sc, by + 10); g.stroke(); g.restore();
          K.text(bx + STALL * sc, by + 21, '失速线 约 12°', { size: 9.5, color: COL.red, align: 'center', mono: true });
          K.text(w.ox + 90, 244, stalled ? '失速：气流贴不住了' : '气流还贴着上表面', { size: 11.5, weight: 600, color: stalled ? COL.red : COL.ink2, align: 'center' });
        }
      },
    };
  };

  // 02c · same angle, flat vs cambered
  A.camber = () => {
    const boxL = [0, 0, 180, 170], boxR = [180, 0, 360, 170];
    const L = wingFlow({ cx: 92, cy: 100, scale: 20, alphaDeg: () => 5, n: 80, box: boxL, U: 55, trail: 14 });
    const R = wingFlow({ cx: 272, cy: 100, scale: 20, m: 0.1, alphaDeg: () => 5, n: 80, box: boxR, U: 55, trail: 14 });
    const clFlat = Math.sin(5 * D2R), clArc = Math.sin(5 * D2R + Math.atan(0.1));
    return {
      w: 360, h: 170, warm: 3,
      label: '动画：同样 5 度迎角，平板和带弧度的薄翼；带弧度的把气流偏转得更多，升力更大',
      step: (st, dt, t) => { L.P.step(dt, t); R.P.step(dt, t); },
      draw(K, t) {
        const g = K.g;
        mirror(g, 0, 360, () => {
          g.save(); g.beginPath(); g.rect(0, 0, 179, 170); g.clip(); L.P.draw(g); g.restore();
          g.save(); g.beginPath(); g.rect(181, 0, 179, 170); g.clip(); R.P.draw(g); g.restore();
          L.drawWing(K, t); R.drawWing(K, t);
        });
        K.line(180, 26, 180, 162, { color: COL.grid, width: 1 });
        const s = 30 / clFlat;
        K.arrow(276, 94, 276, 94 - clFlat * s, { color: COL.ink, width: 2 });
        K.arrow(96, 90, 96, 90 - clArc * s, { color: COL.ink, width: 2 });
        K.text(190, 160, '平板', { size: 12, weight: 600 });
        K.text(10, 160, '带一点弧度：升力约 2 倍', { size: 12, weight: 600 });
        K.text(8, 16, '两边都是 5° 迎角', { size: 10, color: COL.ink2, mono: true });
        K.flightKey(352, 16);
      },
    };
  };

  // 03 · glide ratio as a staircase: every 1 down, 5 forward
  A.glide = () => {
    const u = 16, x0 = 22, gy = 150, H = 4, R = 5; // 4 units high, lands 20 units away
    const y0 = gy - H * u;
    return {
      w: 360, h: 180, dur: 7.5, still: 5.2,
      label: '动画：滑翔比 5 比 1 的纸飞机每下降 1 格就前进 5 格，从 4 格高处滑出 20 格远',
      draw(K, t) {
        const g = K.g, fade = 1 - seg(t, 7, 7.5);
        g.save(); g.strokeStyle = COL.grid; g.lineWidth = 1;
        for (let x = x0; x <= x0 + R * H * u + 1; x += u) { g.beginPath(); g.moveTo(x, y0 - 8); g.lineTo(x, gy); g.stroke(); }
        for (let y = y0; y <= gy + 0.5; y += u) { g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + R * H * u, y); g.stroke(); }
        g.restore();
        K.line(8, gy, 352, gy, { color: COL.soft, width: 1.2 });
        const k = clamp((t - 0.5) / 5.5);
        const dist = k * R * H; // units forward
        const drop = dist / R;
        // staircase drawn up to here
        for (let i = 0; i < Math.floor(drop + 1e-6); i++) {
          const sx = x0 + i * R * u, sy = y0 + i * u;
          K.line(sx, sy, sx + R * u, sy, { color: COL.red, width: 1.6, dash: [4, 3], alpha: fade });
          K.line(sx + R * u, sy, sx + R * u, sy + u, { color: COL.blue, width: 2.2, alpha: fade });
        }
        K.line(x0, y0, x0 + dist * u, y0 + drop * u, { color: COL.ink, width: 1.2, alpha: 0.5 * fade });
        K.plane(x0 + dist * u, y0 + drop * u - 2, 0.7, Math.atan(1 / R) / D2R, fade);
        if (drop >= 1) {
          K.text(x0 + 2.5 * u, y0 - 4, '前进 5', { size: 11, color: COL.red, align: 'center', alpha: fade });
          K.text(x0 + R * u + 5, y0 + u * 0.75, '下降 1', { size: 11, color: COL.blue, alpha: fade });
        }
        K.stage(`已下降 ${drop.toFixed(1)} 格，前进 ${dist.toFixed(1)} 格`, 10, 22, fade);
        if (k >= 1) K.text(350, 22, '4 格高 × 滑翔比 5 = 20 格远', { size: 12, weight: 600, align: 'right', alpha: seg(t, 6, 6.4) * fade });
      },
    };
  };

  // 04 · a wind tunnel for two wings: the small one needs faster air to carry the same 5 g
  A.tunnel = (ctx) => {
    const lanes = [['hammer', '锤头'], ['loop', '翻筋斗机']].map(([id, name], i) => {
      const pose = ctx.pose(id), st = ctx.S[id];
      const polys = pose.map(({ v }) => v.map((p) => [p[0], p[2]]));
      let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
      for (const poly of polys) for (const [x, z] of poly) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
      return { id, name, polys, bx: [x0, x1, z0, z1], area: st.area, v: ctx.speed(st.area), cy: 58 + i * 98 };
    });
    const k = 0.34; // px per mm, same for both
    const px = 25; // px per (m/s) of air speed
    const box = [0, 0, 360, 210];
    const flows = lanes.map((ln) => particles({
      n: 46, bounds: [0, ln.cy - 44, 360, ln.cy + 44], trail: 7, width: 1.2,
      spawn: (first) => [first ? Math.random() * 360 : 368, ln.cy - 42 + Math.random() * 84],
      vel: () => [-ln.v * px, 0],
      color: () => COL.blue,
    }));
    return {
      w: 360, h: 210, warm: 4,
      label: `动画：两股风以不同速度吹过锤头和翻筋斗机；锤头机翼小，需要约 ${lanes[0].v.toFixed(1)} 米每秒，翻筋斗机约 ${lanes[1].v.toFixed(1)} 米每秒`,
      step: (st, dt, t) => flows.forEach((f) => f.step(dt, t)),
      draw(K) {
        const g = K.g;
        flows.forEach((f) => f.draw(g));
        for (const ln of lanes) {
          const [x0, x1, z0, z1] = ln.bx, cx = 200, cz = (z0 + z1) / 2, mx = (x0 + x1) / 2;
          g.save();
          g.fillStyle = COL.silb; g.strokeStyle = COL.silb; g.lineWidth = 0.8; g.lineJoin = 'round';
          for (const poly of ln.polys) {
            g.beginPath();
            poly.forEach(([x, z], j) => { const X = cx + (x - mx) * k, Y = ln.cy + (z - cz) * k; if (j) g.lineTo(X, Y); else g.moveTo(X, Y); });
            g.closePath(); g.fill(); g.stroke();
          }
          g.restore();
          K.text(10, ln.cy - 30, `${ln.name} · ${ln.area.toFixed(0)} cm²`, { size: 12, weight: 600 });
          K.text(10, ln.cy - 14, `需要 ${ln.v.toFixed(1)} m/s`, { size: 11.5, mono: true, color: COL.blue });
        }
        K.line(0, 107, 360, 107, { color: COL.grid });
        K.text(350, 204, '俯视 · 同一比例 · 两架都是 5 克', { size: 10, color: COL.ink2, align: 'right', mono: true });
      },
    };
  };

  // 05 · a gust lifts the nose; with the CG ahead it swings back, with the CG behind it keeps going
  A.cg = () => {
    const pitch = (t, stable) => {
      if (t < 1) return 0;
      if (t < 1.35) return 14 * smooth((t - 1) / 0.35);
      const u = t - 1.35;
      return stable ? 14 * Math.exp(-1.1 * u) * Math.cos(3.2 * u) : Math.min(80, 14 * Math.exp(0.95 * u));
    };
    return {
      w: 360, h: 200, dur: 7, still: 2.1,
      label: '动画：阵风把机头抬起。重心在前的飞机被升力压回原位；重心在后的飞机越抬越高，直到失速',
      draw(K, t) {
        for (const [cx, stable] of [[92, true], [272, false]]) {
          const th = pitch(t, stable);
          const cgOff = stable ? 6 : -14, lcOff = stable ? -12 : 8; // along the body, nose = +x
          const cy = 92, s = 2.1, a = -th * D2R;
          K.plane(cx, cy, s, -th);
          const at = (o) => [cx + o * s * Math.cos(a), cy + o * s * Math.sin(a)];
          const [gx, gy] = at(cgOff), [lx, ly] = at(lcOff);
          K.cg(gx, gy, 4.5);
          K.ring(lx, ly, 4);
          if (t > 1 && t < 1.5) { K.arrow(cx + 40, cy + 46, cx + 40, cy + 18, { color: COL.soft, alpha: 1 - seg(t, 1.3, 1.5) }); K.text(cx + 46, cy + 44, '阵风', { size: 11, color: COL.ink2 }); }
          if (t > 1.2) {
            const L = 26 + th * 1.4;
            K.arrow(lx, ly - 6, lx, ly - 6 - L, { color: COL.blue });
            if (stable) K.arcArrow(gx, gy, 40, -1.9, -0.9 + 0.1, { color: COL.ink, alpha: th > 1 ? 1 : 0.3 });
            else K.arcArrow(gx, gy, 40, -0.9, -2.0, { color: COL.red });
          }
          K.text(cx, 168, stable ? '重心在前' : '重心在后', { size: 12.5, weight: 600, align: 'center' });
          K.text(cx, 186, stable ? '升力在后面，把头压回来' : (th > 60 ? '失速，翻落' : '升力在前面，越抬越高'), { size: 11, color: stable ? COL.ink2 : COL.red, align: 'center' });
        }
        K.line(180, 10, 180, 190, { color: COL.grid });
        K.cg(16, 16, 4); K.text(25, 20, '重心', { size: 10.5, color: COL.ink2 });
        K.ring(64, 16, 4); K.text(73, 20, '升力中心', { size: 10.5, color: COL.ink2 });
      },
    };
  };

  // 06 · bending the trailing edge up turns the flow up, pushes the tail down, lifts the nose
  A.elevator = () => {
    const del = (t) => 24 * seg(t, 0.8, 2.4) * (1 - seg(t, 6, 7));
    const wx0 = 40, wx1 = 250, wy = 104, flap = 40;
    const P = particles({
      n: 70, bounds: [0, 30, 360, 180], trail: 10, width: 1.3,
      spawn: (first) => [first ? Math.random() * 360 : -6, 34 + Math.random() * 142],
      vel: (x, y, t) => {
        const d = del(t) * D2R;
        const near = Math.exp(-Math.pow((y - wy) / 30, 2));
        const after = smooth((x - (wx1 - flap)) / 50);
        return [70, -70 * Math.tan(d) * 0.9 * near * after * (y < wy ? 1 : 1.1)];
      },
      color: () => COL.blue,
    });
    return {
      w: 360, h: 200, dur: 7.5, still: 3.5, warm: 3,
      label: '动画：机翼后缘向上翘起，经过的气流被向上偏转，反作用力把尾部往下压，机头随之抬起',
      step: (st, dt, t) => P.step(dt, t),
      draw(K, t) {
        const g = K.g, d = del(t);
        const hx = wx1 - flap;
        mirror(g, 0, 360, () => {
          P.draw(g);
          g.save(); g.lineCap = 'round';
          g.strokeStyle = COL.ink; g.lineWidth = 6;
          const fx = hx + flap * Math.cos(d * D2R), fy = wy - flap * Math.sin(d * D2R);
          g.beginPath(); g.moveTo(wx0, wy); g.lineTo(hx, wy); g.lineTo(fx, fy); g.stroke();
          g.strokeStyle = COL.kraft; g.lineWidth = 3.4; g.stroke();
          g.restore();
        });
        const mx = (x) => 360 - x;
        if (d > 2) {
          const f = d / 24;
          K.arrow(mx(hx + 20), wy + 8, mx(hx + 20), wy + 8 + 42 * f, { color: COL.red, width: 2 });
          K.text(mx(hx + 28), wy + 26 + 20 * f, '尾部被往下压', { size: 11.5, color: COL.red, align: 'right' });
        }
        K.text(mx(hx - 10), wy - 12, `后缘上翘 ${d.toFixed(0)}°`, { size: 11, mono: true, color: COL.ink2 });
        K.text(mx(wx0) - 4, wy - 12, '机头方向 →', { size: 10.5, color: COL.ink2, align: 'right' });
        K.flightKey(352, 40);
        // inset: the whole plane pitches up as the tail is pushed down
        const th = d * 0.45;
        g.save(); g.fillStyle = 'rgba(246,247,245,.9)'; g.strokeStyle = COL.grid; g.fillRect(262, 128, 92, 64); g.strokeRect(262, 128, 92, 64); g.restore();
        K.plane(308, 164, 0.85, -th);
        if (d > 4) K.arcArrow(308, 164, 30, -0.35, -1.25, { color: COL.ink });
        K.text(308, 188, d > 4 ? '机头抬起' : '整架飞机', { size: 10.5, color: COL.ink2, align: 'center' });
        K.stage(d < 2 ? '后缘平直：气流平平地流过' : '后缘翘起 → 气流向上偏 → 尾部被压下', 10, 20);
      },
    };
  };

  // 07 · roll disturbance: dihedral turns sideslip into a restoring roll; a flat wing just stays tilted
  A.dihedral = () => {
    const roll = (t, v) => {
      if (t < 1) return 0;
      if (t < 1.4) return 24 * smooth((t - 1) / 0.4);
      const u = t - 1.4;
      return v ? 24 * Math.exp(-0.75 * u) * Math.cos(1.6 * u) : 24 + 6 * smooth(u / 4);
    };
    return {
      w: 360, h: 200, dur: 7.5, still: 2.2,
      label: '动画：阵风让飞机倾斜。有上反角的飞机向低处侧滑，低翼迎风升力变大，自己扶正；平机翼的飞机一直歪着',
      draw(K, t) {
        for (const [cx, v] of [[92, true], [272, false]]) {
          const r = roll(t, v), cy = 92 + (v ? 0 : 20 * smooth((t - 1.4) / 5));
          K.front(cx, cy, -r, 66, v ? 13 : 0);
          if (t > 1 && t < 1.6) { K.arrow(cx + 50, cy + 44, cx + 50, cy + 12, { color: COL.soft, alpha: 1 - seg(t, 1.4, 1.6) }); K.text(cx + 30, cy + 58, '阵风', { size: 11, color: COL.ink2 }); }
          if (t > 1.5 && r > 3) {
            // relative wind from the low side (left, because it rolled left-down)
            const a = clamp(r / 24);
            for (let i = 0; i < 3; i++) {
              const ph = ((t * 1.3 + i / 3) % 1);
              K.arrow(cx - 88 + ph * 20, cy + 26 - i * 12, cx - 68 + ph * 20, cy + 20 - i * 12, { color: COL.soft, alpha: a * 0.9, width: 1.4 });
            }
            const rr = -r * D2R, c = Math.cos(rr), s = Math.sin(rr);
            const tip = (xl) => [cx + xl * c, cy + xl * s];
            const [lx, ly] = tip(-44), [hx, hy] = tip(44);
            const big = v ? 40 : 26, small = v ? 18 : 26;
            K.arrow(lx, ly - 6, lx + s * big, ly - 6 - c * big, { color: COL.blue, width: 2 });
            K.arrow(hx, hy - 6, hx + s * small, hy - 6 - c * small, { color: COL.blue, width: 2 });
            if (v) K.arcArrow(cx, cy, 58, 2.45, 3.05, { color: COL.ink, alpha: clamp(r / 10) });
          }
          K.text(cx, 176, v ? '有上反角' : '平机翼', { size: 12.5, weight: 600, align: 'center' });
          K.text(cx, 193, v ? '低翼迎风、升力大 → 扶正' : '两边升力一样 → 一直歪着', { size: 11, color: v ? COL.ink2 : COL.red, align: 'center' });
        }
        K.line(180, 10, 180, 190, { color: COL.grid });
        K.text(10, 20, '正视（迎面看）', { size: 10.5, color: COL.ink2, mono: true });
      },
    };
  };

  // 08 · a yaw gust: vertical area behind the CG pushes the nose back (top view, nose up)
  A.yaw = () => {
    const yaw = (t, stable) => {
      if (t < 1) return 0;
      if (t < 1.3) return 22 * smooth((t - 1) / 0.3);
      const u = t - 1.3;
      return stable ? 22 * Math.exp(-0.9 * u) * Math.cos(2.4 * u) : Math.min(90, 22 * Math.exp(0.6 * u));
    };
    const top = (K, x, y, deg, stable) => {
      const g = K.g;
      g.save(); g.translate(x, y); g.rotate(deg * D2R);
      g.lineJoin = 'round'; g.strokeStyle = COL.ink; g.lineWidth = 1.3;
      g.fillStyle = COL.paper;
      g.beginPath(); g.moveTo(0, -52); g.lineTo(44, 30); g.lineTo(0, 22); g.lineTo(-44, 30); g.closePath(); g.fill(); g.stroke();
      // vertical surface (keel / fin) seen from above as a thick bar
      g.strokeStyle = COL.silb; g.lineWidth = 6; g.lineCap = 'round';
      g.beginPath(); if (stable) { g.moveTo(0, 2); g.lineTo(0, 34); } else { g.moveTo(0, -46); g.lineTo(0, -10); } g.stroke();
      g.restore();
      K.cg(x, y, 4.5);
    };
    return {
      w: 360, h: 210, dur: 7, still: 2,
      label: '动画：阵风把机头吹偏。竖直面积在重心后面时，迎面的气流把尾部推回，机头重新对准；在前面时越偏越多',
      draw(K, t) {
        for (const [cx, stable] of [[92, true], [272, false]]) {
          const d = yaw(t, stable), cy = 96;
          // oncoming air from the top
          for (let i = -2; i <= 2; i++) {
            const ph = (t * 1.2 + (i + 2) * 0.2) % 1;
            K.arrow(cx + i * 22, 10 + ph * 24, cx + i * 22, 22 + ph * 24, { color: COL.soft, width: 1.3, alpha: 0.8 });
          }
          top(K, cx, cy, d, stable);
          if (t > 1.3 && Math.abs(d) > 3) {
            const r = d * D2R;
            // the fin's centre after yawing; oncoming air pushes it the same way in both cases
            const [bx, by] = stable ? [cx - Math.sin(r) * 18, cy + Math.cos(r) * 18] : [cx + Math.sin(r) * 28, cy - Math.cos(r) * 28];
            const sg = Math.sign(d);
            K.arrow(bx - 28 * sg, by, bx - 7 * sg, by, { color: COL.red, width: 2 });
            K.arcArrow(cx, cy, 62, -Math.PI / 2 + (stable ? 0.55 : 0.2), -Math.PI / 2 + (stable ? 0.05 : 0.75), { color: stable ? COL.ink : COL.red });
          }
          K.text(cx, 178, stable ? '竖直面积在重心后面' : '竖直面积在重心前面', { size: 12, weight: 600, align: 'center' });
          K.text(cx, 195, stable ? '被气流推回来，机头对准前方' : '越偏越多，打转侧滑', { size: 11, color: stable ? COL.ink2 : COL.red, align: 'center' });
        }
        K.line(180, 10, 180, 200, { color: COL.grid });
        K.text(352, 110, '俯视', { size: 10.5, color: COL.ink2, mono: true, align: 'right' });
      },
    };
  };

  // 09 · bank the wings: lift tilts, its sideways part curves the path
  A.turn = () => {
    const bank = (t) => 30 * seg(t, 1, 2.4) * (1 - seg(t, 6.6, 7.8));
    let path = [], hx = 0, hy = 0, head = 0;
    const reset = () => { path = []; hx = 214; hy = 150; head = -Math.PI / 2 + 0.9; };
    reset();
    return {
      w: 360, h: 200, dur: 8.5, still: 4,
      label: '动画：飞机向一侧倾斜，升力随之倾斜，分出一个向侧面的力，把飞行路线拉成弯道',
      reset,
      step(st, dt, t) {
        const b = bank(t) * D2R, v = 36;
        head -= (9.81 * Math.tan(b) / 3.2) * dt * 0.55; // left wing down → turn left
        hx += Math.cos(head) * v * dt; hy += Math.sin(head) * v * dt;
        path.push([hx, hy]);
        if (path.length > 400) path.shift();
      },
      draw(K, t) {
        const b = bank(t);
        // left: front view with lift split into parts
        const cx = 88, cy = 110;
        K.front(cx, cy, -b, 62, 10);
        const r = -b * D2R, L = 70;
        const lx = cx + Math.sin(-r) * -L, ly = cy - Math.cos(r) * L;
        K.arrow(cx, cy - 4, cx - Math.sin(b * D2R) * L, cy - 4 - Math.cos(b * D2R) * L, { color: COL.blue, width: 2.2 });
        K.text(cx - Math.sin(b * D2R) * L - 6, cy - 8 - Math.cos(b * D2R) * L, '升力', { size: 12, weight: 600, align: 'right' });
        if (b > 3) {
          K.arrow(cx, cy - 4, cx, cy - 4 - Math.cos(b * D2R) * L, { color: COL.blue, dash: [4, 3], width: 1.4 });
          K.arrow(cx, cy - 4, cx - Math.sin(b * D2R) * L, cy - 4, { color: COL.red, dash: [4, 3], width: 1.6 });
          K.text(8, 180, '红：向侧面的分力，拉进弯道', { size: 10.5, color: COL.red });
          K.text(8, 195, '蓝虚线：向上的分力，托住飞机', { size: 10.5, color: COL.blue });
        }
        K.arrow(cx + 4, cy + 30, cx + 4, cy + 54, { color: COL.ink, width: 1.6 });
        K.text(cx + 10, cy + 52, '重力', { size: 10.5, color: COL.ink2 });
        K.text(cx, 20, `正视 · 倾斜 ${b.toFixed(0)}°`, { size: 11, mono: true, color: COL.ink2, align: 'center' });
        K.line(176, 10, 176, 190, { color: COL.grid });
        // right: top view path
        const g = K.g;
        g.save(); g.beginPath(); g.rect(178, 0, 182, 200); g.clip();
        g.strokeStyle = COL.blue; g.lineWidth = 1.8; g.globalAlpha = 0.8; g.beginPath();
        path.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
        g.globalAlpha = 1; g.translate(hx, hy); g.rotate(head + Math.PI / 2);
        g.fillStyle = COL.paper; g.strokeStyle = COL.ink; g.lineWidth = 1.2;
        g.beginPath(); g.moveTo(0, -12); g.lineTo(9, 7); g.lineTo(0, 4); g.lineTo(-9, 7); g.closePath(); g.fill(); g.stroke();
        g.restore();
        K.text(268, 20, '俯视 · 飞行路线', { size: 11, mono: true, color: COL.ink2, align: 'center' });
      },
    };
  };

  // 10 · tip vortices, rear view: short vs long wing with the same vortex size
  A.vortex = () => {
    const wings = [{ cy: 70, half: 58 }, { cy: 176, half: 130 }].map((w) => ({ ...w, cx: 180 }));
    const flows = wings.map((w) => {
      const tips = [[w.cx - w.half, w.cy, -1], [w.cx + w.half, w.cy, 1]]; // right tip turns counter-clockwise (seen from behind)
      return particles({
        n: 70, bounds: [0, w.cy - 50, 360, w.cy + 50], trail: 12, width: 1.3, life: 2.2,
        spawn: () => {
          const [tx, ty] = tips[Math.random() < 0.5 ? 0 : 1];
          const r = 6 + Math.random() * 26, a = Math.random() * 2 * Math.PI;
          return [tx + r * Math.cos(a), ty + r * Math.sin(a)];
        },
        vel: (x, y) => {
          let vx = 0, vy = 3; // a little downwash everywhere
          for (const [tx, ty, sgn] of tips) {
            const dx = x - tx, dy = y - ty, r2 = dx * dx + dy * dy, rc = 36;
            const f = (sgn * 2600) / Math.max(r2, rc);
            vx += dy * f; vy += -dx * f;
          }
          return [vx, vy];
        },
        color: () => COL.red,
      });
    });
    return {
      w: 360, h: 236, warm: 2,
      label: '动画：后视，翼尖处空气从下面绕到上面卷成翼尖涡；同样大小的涡，在细长机翼上只占很小的比例',
      step: (st, dt, t) => flows.forEach((f) => f.step(dt, t)),
      draw(K) {
        const g = K.g;
        wings.forEach((w, i) => {
          g.save(); g.fillStyle = 'rgba(200,57,43,.08)';
          g.fillRect(w.cx - w.half, w.cy - 34, 18, 68); g.fillRect(w.cx + w.half - 18, w.cy - 34, 18, 68);
          g.restore();
          flows[i].draw(g);
          g.save(); g.lineCap = 'round'; g.strokeStyle = COL.ink; g.lineWidth = 5;
          g.beginPath(); g.moveTo(w.cx - w.half, w.cy); g.lineTo(w.cx + w.half, w.cy); g.stroke();
          g.strokeStyle = COL.paper; g.lineWidth = 2.4; g.stroke(); g.restore();
          K.text(w.cx, w.cy - 12, '低压', { size: 10.5, color: COL.ink2, align: 'center', mono: true });
          K.text(w.cx, w.cy + 20, '高压', { size: 10.5, color: COL.ink2, align: 'center', mono: true });
          const share = Math.round((2 * 18 / (2 * w.half)) * 100);
          K.text(10, w.cy - 38, i === 0 ? `短机翼：翼尖涡影响的部分占约 ${share}%` : `细长机翼：只占约 ${share}%`, { size: 11.5, weight: 600 });
        });
        K.text(352, 230, '后视 · 红色为翼尖涡', { size: 10, color: COL.ink2, align: 'right', mono: true });
      },
    };
  };

  // 11 · the ring wing: air turned down through the tube; spin keeps its axis steady
  A.ring = () => {
    const tx0 = 70, tx1 = 170, ty0 = 60, ty1 = 132, tilt = 5; // front (left) raised
    const P = particles({
      n: 90, bounds: [0, 10, 230, 190], trail: 10, width: 1.3,
      spawn: (first) => [first ? Math.random() * 230 : -6, 16 + Math.random() * 168],
      vel: (x, y) => {
        const inside = smooth((x - tx0) / (tx1 - tx0));
        const near = Math.exp(-Math.pow(Math.max(0, Math.abs(y - (ty0 + ty1) / 2) - 30) / 30, 2));
        return [64, 16 * inside * near];
      },
      color: () => COL.blue,
    });
    let spin = 0;
    return {
      w: 360, h: 200, warm: 3,
      label: '动画：侧视时，经过略微抬头的纸筒的空气被向下偏转，产生升力；正视时，纸筒绕自己的轴旋转，陀螺效应让它稳定',
      step: (st, dt, t) => { P.step(dt, t); spin += dt * 2.2; },
      draw(K) {
        const g = K.g;
        mirror(g, 0, 232, () => {
          g.save(); g.beginPath(); g.rect(0, 0, 232, 200); g.clip(); P.draw(g); g.restore();
          g.save();
          g.translate((tx0 + tx1) / 2, (ty0 + ty1) / 2); g.rotate(tilt * D2R);
          const w = tx1 - tx0, h = ty1 - ty0;
          g.lineWidth = 1.4; g.strokeStyle = COL.ink;
          g.fillStyle = 'rgba(253,252,248,.55)'; g.fillRect(-w / 2, -h / 2, w, h); g.strokeRect(-w / 2, -h / 2, w, h);
          g.fillStyle = COL.kraft; g.fillRect(-w / 2, -h / 2, 16, h); g.strokeRect(-w / 2, -h / 2, 16, h);
          g.restore();
        });
        K.arrow(112, 54, 112, 16, { color: COL.ink, width: 2.2 });
        K.text(119, 22, '升力', { size: 12, weight: 600 });
        K.flightKey(228, 174);
        K.text(10, 190, '侧视：空气穿过纸筒时被推向下', { size: 11, color: COL.ink2 });
        K.line(236, 10, 236, 190, { color: COL.grid });
        // front view: spinning ring with stripes
        const cx = 298, cy = 92, R = 44;
        g.save();
        g.lineWidth = 8; g.strokeStyle = COL.kraft; g.beginPath(); g.arc(cx, cy, R, 0, 2 * Math.PI); g.stroke();
        g.lineWidth = 1.2; g.strokeStyle = COL.ink; g.beginPath(); g.arc(cx, cy, R + 4, 0, 2 * Math.PI); g.stroke();
        g.beginPath(); g.arc(cx, cy, R - 4, 0, 2 * Math.PI); g.stroke();
        g.strokeStyle = COL.ink; g.lineWidth = 2;
        for (let i = 0; i < 6; i++) {
          const a = spin + (i * Math.PI) / 3;
          g.beginPath(); g.moveTo(cx + (R - 4) * Math.cos(a), cy + (R - 4) * Math.sin(a)); g.lineTo(cx + (R + 4) * Math.cos(a), cy + (R + 4) * Math.sin(a)); g.stroke();
        }
        g.restore();
        K.arcArrow(cx, cy, R + 14, -2.4, -0.9, { color: COL.red });
        K.cg(cx, cy, 4);
        K.text(cx, 168, '正视：边转边飞', { size: 12, weight: 600, align: 'center' });
        K.text(cx, 186, '陀螺效应让轴线不乱晃', { size: 11, color: COL.ink2, align: 'center' });
      },
    };
  };

  // ── mounting ──────────────────────────────────────────
  function mount(el, name, ctx) {
    const spec = A[name](ctx);
    el.innerHTML = `<canvas role="img" aria-label="${spec.label}" style="aspect-ratio:${spec.w} / ${spec.h}"></canvas>
      <div class="anim-bar"><button type="button" class="ab-play"></button><button type="button" class="ab-re">重播</button></div>`;
    const cv = el.querySelector('canvas'), g = cv.getContext('2d');
    const bPlay = el.querySelector('.ab-play'), bRe = el.querySelector('.ab-re');
    const st = {};
    let t = 0, playing = !reduce(), visible = false, last = null, raf = 0;
    const K = kit(g);
    const size = () => {
      const cw = cv.clientWidth || 360, dpr = Math.min(2, G.devicePixelRatio || 1);
      cv.width = Math.round(cw * dpr); cv.height = Math.round((cw * spec.h * dpr) / spec.w);
    };
    const render = () => {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, cv.width, cv.height);
      const k = cv.width / spec.w;
      g.setTransform(k, 0, 0, k, 0, 0);
      spec.draw(K, t, st);
    };
    const label = () => { bPlay.textContent = playing ? '暂停' : '播放'; bPlay.setAttribute('aria-pressed', String(!playing)); };
    const frame = (now) => {
      raf = 0;
      if (!el.isConnected) { io.disconnect(); ro.disconnect(); return; }
      const dt = last == null ? 0 : Math.min(0.05, (now - last) / 1000);
      last = now;
      if (playing && visible && dt > 0) {
        t += dt;
        if (spec.dur && t >= spec.dur) { t -= spec.dur; if (spec.reset) spec.reset(st); }
        if (spec.step) spec.step(st, dt, t);
      }
      render();
      if (playing && visible) raf = requestAnimationFrame(frame);
    };
    const kick = () => { if (!raf) { last = null; raf = requestAnimationFrame(frame); } };
    // particle scenes start already filled in; story scenes start at a telling moment when still
    if (spec.warm && spec.step) for (let i = 0; i < spec.warm * 30; i++) spec.step(st, 1 / 30, spec.dur ? 0 : i / 30);
    if (!playing) t = spec.still ?? 0;
    if (!playing && spec.dur && spec.step) { for (let tt = 0; tt < t; tt += 1 / 30) spec.step(st, 1 / 30, tt); }
    bPlay.onclick = () => { playing = !playing; label(); kick(); };
    bRe.onclick = () => { t = 0; if (spec.reset) spec.reset(st); playing = true; label(); kick(); };
    label();
    const io = new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (visible) kick(); }, { threshold: 0.15 });
    const ro = new ResizeObserver(() => { size(); render(); });
    io.observe(el); ro.observe(cv);
    size(); render();
    return () => {
      playing = false;
      if (raf) cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
    };
  }

export const ANIMATION_NAMES = Object.keys(A);
export function mountAnimation(el, name, ctx) { return mount(el, name, ctx); }
