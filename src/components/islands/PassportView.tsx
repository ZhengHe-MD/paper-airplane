import { useEffect, useState } from 'preact/hooks';
import { PASSPORT_EVENT } from './FoldCheckIn';
import {
  PASSPORT_KEY,
  computeStats,
  dayNumberFor,
  emptyPassport,
  loadPassport,
  mergePassports,
  parsePassport,
  savePassport,
  type Passport,
} from '@/lib/passport';
import { clearPhotos, getPhoto } from '@/lib/photo-store';
import { planeUrl, withBase } from '@/lib/url';

interface Props {
  planes: { id: string; name: string }[];
  total: number;
  basePath?: string;
}

/** Stats, recent check-ins and backup for the Passport; fills the static badge wall with photos. */
export default function PassportView({ planes, total, basePath = '/' }: Props) {
  const [passport, setPassport] = useState<Passport | null>(null);
  const [today, setToday] = useState(1);
  const [backup, setBackup] = useState('');
  const [msg, setMsg] = useState('');
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    setToday(dayNumberFor(new Date()));
    setPassport(loadPassport());
    const onChange = () => setPassport(loadPassport());
    window.addEventListener(PASSPORT_EVENT, onChange);
    return () => window.removeEventListener(PASSPORT_EVENT, onChange);
  }, []);

  /* mark the static wall and load badge photos */
  useEffect(() => {
    if (!passport) return;
    const urls: string[] = [];
    let cancelled = false;
    document.querySelectorAll<HTMLElement>('.pp-slot[data-plane-id]').forEach((el) => {
      const id = el.dataset.planeId!;
      const b = passport.badges[id];
      el.classList.toggle('folded', Boolean(b));
      el.title = b ? `已折 · ${b.date}` : '';
      el.querySelector('img.pp-photo')?.remove();
      if (!b) return;
      void getPhoto(id).then((blob) => {
        if (!blob || cancelled) return;
        const url = URL.createObjectURL(blob);
        urls.push(url);
        const img = document.createElement('img');
        img.className = 'pp-photo';
        img.alt = '';
        img.src = url;
        el.querySelector('.thumb')?.append(img);
      });
    });
    return () => {
      cancelled = true;
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [passport]);

  if (!passport) return <div class="pp-stats" aria-hidden="true" />;

  const stats = computeStats(passport, today);
  const name = (id: string) => planes.find((p) => p.id === id)?.name ?? id;
  const recent = Object.values(passport.badges)
    .sort((a, b) => b.day - a.day)
    .slice(0, 12);

  const doImport = () => {
    const raw = backup.trim();
    const parsed = parsePassport(raw);
    if (!raw || Object.keys(parsed.badges).length === 0) {
      setMsg('没认出这段备份。');
      return;
    }
    const merged = mergePassports(passport, parsed);
    savePassport(merged);
    setPassport(merged);
    setMsg(`已合并，现在有 ${Object.keys(merged.badges).length} 枚徽章。照片不在备份里。`);
  };

  return (
    <>
      <div class="pp-stats">
        <div>
          <b>
            {stats.count}
            <small> / {total}</small>
          </b>
          <span>徽章</span>
        </div>
        <div>
          <b>{stats.streak}</b>
          <span>连续打卡天数</span>
        </div>
        <div>
          <b>{stats.maxStreak}</b>
          <span>最长连续</span>
        </div>
        <div>
          <b>{stats.days}</b>
          <span>打卡过的天数</span>
        </div>
      </div>

      <section>
        <div class="sec-rule">
          <h2>最近打卡</h2>
          <span class="cnt">{stats.today.length > 0 ? '今天已打卡 ✓' : '今天还没打卡'}</span>
        </div>
        {recent.length === 0 ? (
          <p class="pp-empty" style={{ marginTop: '12px' }}>
            还没有徽章。<a href={withBase('/daily/', basePath)}>去挑一架折 →</a>
          </p>
        ) : (
          <table class="pp-log" style={{ marginTop: '12px' }}>
            <thead>
              <tr>
                <th>日期</th>
                <th>飞机</th>
                <th class="num">把握</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((b) => (
                <tr key={b.planeId}>
                  <td class="mono">{b.date}</td>
                  <td>
                    <a href={planeUrl(b.planeId, basePath)}>{name(b.planeId)}</a>
                  </td>
                  <td class="mono num">{Math.round(b.score * 100)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <details class="pp-backup">
        <summary>备份 / 换设备</summary>
        <p class="msg">
          徽章记录只存在这台设备的浏览器里。复制下面这段，到另一台设备粘贴进来就能合并（照片不包含在内）。
        </p>
        <div class="srow">
          <button
            type="button"
            class="btn"
            onClick={async () => {
              const text = localStorage.getItem(PASSPORT_KEY) ?? JSON.stringify(passport);
              setBackup(text);
              try {
                await navigator.clipboard.writeText(text);
                setMsg('已复制备份。');
              } catch {
                setMsg('备份在下面的框里，手动复制即可。');
              }
            }}
          >
            导出备份
          </button>
          <button type="button" class="btn" onClick={doImport}>
            导入并合并
          </button>
          <button
            type="button"
            class="btn"
            onClick={async () => {
              if (!armed) {
                setArmed(true);
                setMsg('会清掉这台设备上的全部徽章和照片。确定的话再点一次。');
                return;
              }
              const empty = emptyPassport();
              savePassport(empty);
              await clearPhotos();
              setPassport(empty);
              setArmed(false);
              setMsg('已清空。');
              window.dispatchEvent(new CustomEvent(PASSPORT_EVENT));
            }}
          >
            {armed ? '再点一次确认清空' : '清空护照'}
          </button>
        </div>
        <textarea
          aria-label="护照备份"
          value={backup}
          onInput={(e) => setBackup((e.target as HTMLTextAreaElement).value)}
        />
        {msg && <p class="msg">{msg}</p>}
      </details>
    </>
  );
}
