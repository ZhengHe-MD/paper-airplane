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
      setMsg('这段文本不对，没导入成功。');
      return;
    }
    const merged = mergePassports(passport, parsed);
    savePassport(merged);
    setPassport(merged);
    setMsg(`已合并，共 ${Object.keys(merged.badges).length} 架。`);
  };

  return (
    <>
      <div class="pp-stats">
        <div>
          <b>
            {stats.count}
            <small> / {total}</small>
          </b>
          <span>已折</span>
        </div>
        <div>
          <b>{stats.streak}</b>
          <span>连续天数</span>
        </div>
        <div>
          <b>{stats.maxStreak}</b>
          <span>最长连续</span>
        </div>
        <div>
          <b>{stats.days}</b>
          <span>累计天数</span>
        </div>
      </div>

      <section>
        <div class="sec-rule">
          <h2>最近打卡</h2>
          <span class="cnt">{stats.today.length > 0 ? '今天已折 ✓' : '今天还没折'}</span>
        </div>
        {recent.length === 0 ? (
          <p class="pp-empty" style={{ marginTop: '12px' }}>
            还没折过。<a href={withBase('/daily/', basePath)}>去挑一架 →</a>
          </p>
        ) : (
          <table class="pp-log" style={{ marginTop: '12px' }}>
            <thead>
              <tr>
                <th>日期</th>
                <th>飞机</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((b) => (
                <tr key={b.planeId}>
                  <td class="mono">{b.date}</td>
                  <td>
                    <a href={planeUrl(b.planeId, basePath)}>{name(b.planeId)}</a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <details class="pp-backup">
        <summary>备份与恢复</summary>
        <p class="msg">记录只存在当前浏览器。复制文本可在其他设备恢复（不含照片）。</p>
        <div class="srow">
          <button
            type="button"
            class="btn"
            onClick={async () => {
              const text = localStorage.getItem(PASSPORT_KEY) ?? JSON.stringify(passport);
              setBackup(text);
              try {
                await navigator.clipboard.writeText(text);
                setMsg('已复制');
              } catch {
                setMsg('请从下面文本框手动复制。');
              }
            }}
          >
            复制备份
          </button>
          <button type="button" class="btn" onClick={doImport}>
            导入
          </button>
          <button
            type="button"
            class="btn"
            onClick={async () => {
              if (!armed) {
                setArmed(true);
                setMsg('会清掉本地所有记录和照片，再点一次确认。');
                return;
              }
              const empty = emptyPassport();
              savePassport(empty);
              await clearPhotos();
              setPassport(empty);
              setArmed(false);
              setMsg('已清空');
              window.dispatchEvent(new CustomEvent(PASSPORT_EVENT));
            }}
          >
            {armed ? '确认清空？' : '清空'}
          </button>
        </div>
        <textarea
          aria-label="备份文本"
          value={backup}
          onInput={(e) => setBackup((e.target as HTMLTextAreaElement).value)}
        />
        {msg && <p class="msg">{msg}</p>}
      </details>
    </>
  );
}
