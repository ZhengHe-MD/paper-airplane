import { useEffect, useState } from 'preact/hooks';
import { computeStats, dayNumberFor, loadPassport, type PassportStats } from '@/lib/passport';
import { withBase } from '@/lib/url';

interface Props {
  planes: { id: string; name: string }[];
  basePath?: string;
}

/** One-line homepage strip: today's check-in status, streak and badge progress. */
export default function CheckInTeaser({ planes, basePath = '/' }: Props) {
  const [s, setS] = useState<(PassportStats & { day: number; pick?: string }) | null>(null);

  useEffect(() => {
    const day = dayNumberFor(new Date());
    const p = loadPassport();
    setS({ ...computeStats(p, day), day, pick: p.pick });
  }, []);

  const name = (id: string) => planes.find((p) => p.id === id)?.name ?? id;
  const href = withBase('/daily/', basePath);
  if (!s) {
    return (
      <a class="dl-teaser" href={href}>
        <b>折纸打卡</b>
        <span class="k">每天折一架没折过的，拍照收集徽章</span>
        <span class="go">去打卡 →</span>
      </a>
    );
  }
  return (
    <a class="dl-teaser" href={href}>
      <span class="idx">#{s.day}</span>
      <b>折纸打卡</b>
      {s.today.length > 0 ? (
        <span class="k">今天已打卡 ✓ {s.today.map(name).join('、')}</span>
      ) : s.pick ? (
        <span class="k">今天还没打卡 · 接着折 {name(s.pick)}</span>
      ) : (
        <span class="k">今天还没打卡 · 挑一架没折过的</span>
      )}
      <span class="mono">
        徽章 {s.count} / {planes.length}
        {s.streak > 0 ? ` · 连续 ${s.streak} 天` : ''}
      </span>
      <span class="go">{s.today.length > 0 ? '再折一架 →' : '去打卡 →'}</span>
    </a>
  );
}
