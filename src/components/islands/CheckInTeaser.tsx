import { useEffect, useState } from 'preact/hooks';
import { computeStats, dayNumberFor, loadPassport, type PassportStats } from '@/lib/passport';
import { withBase } from '@/lib/url';

interface Props {
  planes: { id: string; name: string }[];
  basePath?: string;
}

/** One-line homepage strip: today's check-in status, streak and badge progress. */
export default function CheckInTeaser({ planes, basePath = '/' }: Props) {
  const [s, setS] = useState<(PassportStats & { pick?: string }) | null>(null);

  useEffect(() => {
    const day = dayNumberFor(new Date());
    const p = loadPassport();
    setS({ ...computeStats(p, day), pick: p.pick });
  }, []);

  const name = (id: string) => planes.find((p) => p.id === id)?.name ?? id;
  const href = withBase('/daily/', basePath);
  if (!s) {
    return (
      <a class="dl-teaser" href={href}>
        <b>折纸打卡</b>
        <span class="k">折好拍张照，集齐 {planes.length} 架</span>
        <span class="go">去打卡 →</span>
      </a>
    );
  }
  return (
    <a class="dl-teaser" href={href}>
      <b>折纸打卡</b>
      {s.today.length > 0 ? (
        <span class="k">今天折了 {s.today.map(name).join('、')}</span>
      ) : s.pick ? (
        <span class="k">接着折 {name(s.pick)}</span>
      ) : (
        <span class="k">今天还没折</span>
      )}
      <span class="mono">
        {s.count} / {planes.length}
        {s.streak > 0 ? ` · 连续 ${s.streak} 天` : ''}
      </span>
      <span class="go">{s.today.length > 0 ? '再折一架 →' : '去打卡 →'}</span>
    </a>
  );
}
