export interface ThrowingGuide {
  title: string;
  fig: string;
  body: string;
}

const plane = (x: number, y: number, s = 1, rot = 0, cls = 'lf-paper') =>
  `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path class="${cls}" stroke-width="${1.2 / s}" stroke-linejoin="round" d="M26 0 L-24 -9 L-20 0 L-24 5 Z"/><path class="lf-kraft" stroke-width="${1 / s}" d="M26 0 L-22 -2 L-24 5 Z"/></g>`;

const t = (x: number, y: number, s: string, cls = 'lf-t', anchor = 'middle') =>
  `<text class="${cls}" x="${x}" y="${y}" text-anchor="${anchor}">${s}</text>`;

const svg = (w: number, h: number, label: string, body: string) =>
  `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">${body}</svg>`;

const ground = (y: number, x1 = 10, x2 = 330) =>
  `<line class="lf-soft" x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke-width="1.2"/>`;

export const THROWING_GUIDES: ThrowingGuide[] = [
  {
    title: '握法：捏在重心下面',
    fig: svg(
      340,
      130,
      '拇指和食指捏住机身下方、靠近重心的位置，而不是捏尾巴',
      plane(170, 58, 2.6, 0) +
        `<circle class="lf-redf" cx="150" cy="80" r="5"/><circle class="lf-redf" cx="162" cy="80" r="5"/>` +
        t(156, 108, '捏这里（重心下方的机身）', 'lf-t') +
        `<path class="lf-soft" d="M100 60v34" stroke-dasharray="3 3"/>` +
        t(100, 124, '别捏尾巴', 'lf-tm'),
    ),
    body: '用拇指和食指捏住机腹那条龙骨，位置在重心下方或略靠前。捏着尾巴扔，力从后面推过来会把飞机推歪，一出手就翻。出手时两只机翼保持水平。',
  },
  {
    title: '远距离：快、稳、略微向上',
    fig: svg(
      340,
      130,
      '远距离投掷：大力、向上约二十到四十度出手，飞机先爬升再长距离滑翔',
      ground(116) +
        `<path class="lf-blue" stroke-width="1.8" fill="none" d="M24 100 Q90 20 170 40 Q260 64 330 110"/>` +
        `<path class="lf-soft" d="M24 100 L110 100" stroke-width="1"/><path class="lf-ink" d="M70 100 A46 46 0 0 0 62 72" fill="none" stroke-width="1.2"/>` +
        t(80, 90, '20°–40°', 'lf-tm', 'start') +
        plane(58, 70, 0.7, -38) +
        t(250, 40, '先爬升，再滑翔', 'lf-tm'),
    ),
    body: '适合飞镖、钝头这些结实的机型。握紧，全力向前上方扔，像投棒球或美式橄榄球的传球，手腕在最后一刻送出去。出手角度越大，越需要飞机本身结构硬、调得稳，否则会在最高点失速翻滚。纪录级的投掷会把角度抬得很高。',
  },
  {
    title: '滞空：几乎垂直向上',
    fig: svg(
      340,
      150,
      '滞空投掷：几乎垂直向上全力扔出，飞机在最高点翻正，然后盘旋着慢慢降落',
      ground(140) +
        `<path class="lf-blue" stroke-width="1.8" fill="none" d="M60 132 L96 22 Q104 4 122 14 Q170 40 220 36 Q280 32 290 60 Q296 86 250 88 Q210 88 220 110 Q232 132 280 134"/>` +
        plane(84, 60, 0.7, -72) +
        t(40, 90, '接近垂直', 'lf-tm', 'start') +
        t(250, 22, '翻正后盘旋下降', 'lf-tm'),
    ),
    body: '滞空纪录的扔法。把飞机几乎笔直地向上全力扔，让它在最高点自己翻正，再慢慢盘旋着滑下来。飞机必须结实、锁得牢，并且调成轻微转弯，一侧后缘稍微多翘一点，这样它会盘旋，不会一路飞到墙上。室内要有足够高的天花板。',
  },
  {
    title: '滑翔：轻推，别用力',
    fig: svg(
      340,
      110,
      '滑翔投掷：与肩同高、水平或略向下轻推，速度像快步走',
      ground(96) +
        `<path class="lf-blue" stroke-width="1.8" fill="none" d="M30 44 Q150 48 326 88"/>` +
        plane(44, 44, 0.8, 2) +
        t(40, 28, '水平或略向下', 'lf-tm', 'start') +
        t(250, 64, '慢而平', 'lf-tm'),
    ),
    body: '宽翼滑翔机和室内机要放出去，不是扔出去。手臂平举，水平或稍微向下，以快步走的速度把它推出去。用力过猛，大翼面会产生过多升力，飞机猛地抬头，翻筋斗或失速。',
  },
  {
    title: '特技：让机翼倾斜着出手',
    fig: svg(
      340,
      130,
      '特技与回旋：出手时让飞机向一侧倾斜，配合后缘调整，飞机会转弯、兜圈或翻筋斗',
      `<g transform="translate(90 64) rotate(-35)"><path class="lf-paper" stroke-width="1.4" stroke-linejoin="round" d="M-60 -10 L0 0 L60 -10 L60 -6 L0 4 L-60 -6 Z"/><path class="lf-kraft" stroke-width="1.2" d="M-3 2 L0 26 L3 2 Z"/></g>` +
        t(90, 120, '正视：倾斜出手', 'lf-tm') +
        `<path class="lf-blue" stroke-width="1.8" fill="none" d="M190 104 Q330 110 320 60 Q312 14 260 24 Q220 32 214 64"/><polygon class="lf-bluef" points="212,72 208,62 219,63"/>` +
        t(262, 122, '俯视：转一圈回来', 'lf-tm'),
    ),
    body: '回旋、兜圈这类特技靠倾斜加调舵。出手时让机翼向一侧倾斜，再把那一侧的后缘多翘一点，飞机就会持续转弯。想翻筋斗，就把两侧后缘都往上翘，稍用力平着扔。',
  },
];
