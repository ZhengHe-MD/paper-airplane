import type { FlightPurposeId } from './schema';

export interface FlightPurpose {
  id: FlightPurposeId;
  name: string;
  en: string;
  desc: string;
  glyph: (cls?: string) => string;
}

const makeGlyph =
  (d: string, extra = '') =>
  (cls = '') => {
    const m = d.match(/M([\d.]+) ([\d.]+)/);
    const cx = m?.[1] ?? '4';
    const cy = m?.[2] ?? '36';
    return `<svg class="${cls}" viewBox="0 0 88 44" aria-hidden="true"><line x1="2" y1="42" x2="86" y2="42" stroke="currentColor" stroke-width="1" opacity=".3"/><path d="${d}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>${extra}<circle cx="${cx}" cy="${cy}" r="2.6" fill="currentColor"/></svg>`;
  };

export const FLIGHT_PURPOSES: FlightPurpose[] = [
  {
    id: 'distance',
    name: '远距离',
    en: 'Distance',
    desc: '扔得越用力，飞得越远。窄翼，机头重，结构硬，扛得住全力一扔。代价是速度快、滑翔差，扔不好就一头扎下。',
    glyph: makeGlyph('M4 36 Q18 12 36 14 Q60 16 84 38'),
  },
  {
    id: 'glide',
    name: '长滞空',
    en: 'Time aloft',
    desc: '目标是在空中待得久。翼面积大，翼载荷低，飞得慢，飘得久。适合轻推出手，或者向上抛到高处再慢慢滑下。',
    glyph: makeGlyph('M8 40 L20 6 Q24 2 30 6 Q42 16 56 16 Q74 16 70 28 Q66 36 82 38'),
  },
  {
    id: 'stunt',
    name: '特技',
    en: 'Aerobatics',
    desc: '翻筋斗，兜圈，飞回手里。靠的是刻意的不对称、翘起的后缘和倾斜着出手，用稳定换来听话的转弯。',
    glyph: makeGlyph('M4 36 C24 36 38 34 44 22 C50 8 30 6 30 20 C30 32 56 36 84 30'),
  },
  {
    id: 'indoor',
    name: '室内慢飞 · 奇型',
    en: 'Indoor & odd',
    desc: '在客厅里也能玩的慢速机，以及长得不像飞机的环形翼。飞得慢，摔不坏，形状本身就是最大的看点。',
    glyph: makeGlyph(
      'M4 30 Q26 20 46 26 T84 34',
      '<circle cx="64" cy="14" r="7" fill="none" stroke="currentColor" stroke-width="1.6"/>',
    ),
  },
];
