import { useEffect, useRef, useState } from 'preact/hooks';
import { FOLD_CHECK_MESSAGES, findDuplicate, type FoldCheckResult } from '@/lib/fold-check/classify';
import {
  awardBadge,
  computeStats,
  dayNumberFor,
  loadPassport,
  removeBadge,
  savePassport,
  shareText,
  type Badge,
} from '@/lib/passport';
import {
  allEmbeddings,
  canvasToJpeg,
  decodeImage,
  deletePhoto,
  getPhoto,
  putEmbedding,
  putPhoto,
} from '@/lib/photo-store';
import { withBase } from '@/lib/url';

interface Props {
  planeId: string;
  planeName: string;
  total: number;
  basePath?: string;
  /** `panel` is the compact version used inside the daily check-in page. */
  variant?: 'page' | 'panel';
}

type Phase = 'idle' | 'loading' | 'checking' | 'pass' | 'fail' | 'error';

/** Fired on window whenever the passport changes, so other islands can refresh. */
export const PASSPORT_EVENT = 'passport-change';

function notify() {
  window.dispatchEvent(new CustomEvent(PASSPORT_EVENT));
}

/**
 * Photo check-in for one Plane: take or choose a photo, verify on-device that it shows a folded
 * paper airplane, and award the Plane's badge (photo kept locally as the badge picture).
 */
export default function FoldCheckIn({ planeId, planeName, total, basePath = '/', variant = 'page' }: Props) {
  const cameraRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [ready, setReady] = useState(false);
  const [badge, setBadge] = useState<Badge | null>(null);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>('idle');
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<FoldCheckResult | null>(null);
  const [error, setError] = useState('');
  const [count, setCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [shareMsg, setShareMsg] = useState('');
  const [armedRemove, setArmedRemove] = useState(false);
  const blobRef = useRef<Blob | null>(null);

  const refresh = async () => {
    const p = loadPassport();
    const b = p.badges[planeId] ?? null;
    const s = computeStats(p, dayNumberFor(new Date()));
    setBadge(b);
    setCount(s.count);
    setStreak(s.streak);
    if (b) {
      const blob = await getPhoto(planeId);
      setPhotoUrl((old) => {
        if (old) URL.revokeObjectURL(old);
        return blob ? URL.createObjectURL(blob) : null;
      });
    } else {
      setPhotoUrl((old) => {
        if (old) URL.revokeObjectURL(old);
        return null;
      });
    }
    setReady(true);
  };

  useEffect(() => {
    setPhase('idle');
    setResult(null);
    setPreviewUrl(null);
    setShareMsg('');
    setArmedRemove(false);
    void refresh();
    const onChange = () => void refresh();
    window.addEventListener(PASSPORT_EVENT, onChange);
    return () => window.removeEventListener(PASSPORT_EVENT, onChange);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [planeId]);

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setShareMsg('');
    setError('');
    setResult(null);
    try {
      const canvas = await decodeImage(file, 640);
      const jpeg = await canvasToJpeg(canvas);
      blobRef.current = jpeg;
      setPreviewUrl((old) => {
        if (old) URL.revokeObjectURL(old);
        return URL.createObjectURL(jpeg);
      });
      setPhase('loading');
      setProgress(0);
      const { checkFoldPhoto } = await import('@/lib/fold-check/runtime');
      const { result: checked, embedding } = await checkFoldPhoto(canvas, (f) => {
        setProgress(f);
        if (f >= 1) setPhase('checking');
      });
      let r = checked;
      if (r.pass) {
        const badges = loadPassport().badges;
        const others = (await allEmbeddings()).filter(([id]) => badges[id]);
        if (findDuplicate(embedding, others, planeId)) r = { ...r, pass: false, reason: 'duplicate' };
      }
      setResult(r);
      if (r.pass) {
        const today = dayNumberFor(new Date());
        const next = awardBadge(loadPassport(), planeId, today, r.score);
        savePassport(next);
        await putPhoto(planeId, jpeg);
        await putEmbedding(planeId, embedding);
        setPhase('pass');
        notify();
      } else {
        setPhase('fail');
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setPhase('error');
    }
  };

  const share = async () => {
    const url = `${window.location.origin}${withBase('/daily/', basePath)}`;
    const text = shareText(
      { day: dayNumberFor(new Date()), planeName, count, total, streak },
      url,
    );
    try {
      const blob = blobRef.current ?? (await getPhoto(planeId));
      const file = blob ? new File([blob], `${planeId}.jpg`, { type: 'image/jpeg' }) : null;
      if (file && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text });
        return;
      }
      if (navigator.share && matchMedia('(pointer: coarse)').matches) {
        await navigator.share({ text });
        return;
      }
      await navigator.clipboard.writeText(text);
      setShareMsg('打卡文字已复制。');
    } catch {
      setShareMsg(text);
    }
  };

  const revoke = async () => {
    if (!armedRemove) {
      setArmedRemove(true);
      return;
    }
    savePassport(removeBadge(loadPassport(), planeId));
    await deletePhoto(planeId);
    setArmedRemove(false);
    setPhase('idle');
    setPreviewUrl(null);
    notify();
  };

  const busy = phase === 'loading' || phase === 'checking';
  const pickers = (label: string) => (
    <div class="ci-actions">
      <button type="button" class="btn pri" disabled={busy} onClick={() => cameraRef.current?.click()}>
        📷 {label}
      </button>
      <button type="button" class="btn" disabled={busy} onClick={() => fileRef.current?.click()}>
        从相册选
      </button>
      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        hidden
        onChange={(e) => {
          const input = e.currentTarget as HTMLInputElement;
          void onFile(input.files?.[0]);
          input.value = '';
        }}
      />
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          const input = e.currentTarget as HTMLInputElement;
          void onFile(input.files?.[0]);
          input.value = '';
        }}
      />
    </div>
  );

  if (!ready) return <div class={`checkin ${variant}`} aria-hidden="true" />;

  const shownPhoto = previewUrl ?? photoUrl;
  const earned = Boolean(badge);

  return (
    <div class={`checkin ${variant}${earned ? ' earned' : ''}`}>
      <div class="ci-photo" data-empty={shownPhoto ? undefined : ''}>
        {shownPhoto ? (
          <img src={shownPhoto} alt={`${planeName}的打卡照片`} />
        ) : (
          <span class="ci-ph" aria-hidden="true">
            ✈︎
          </span>
        )}
        {busy && (
          <div class="ci-veil">
            {phase === 'loading' ? (
              <>
                <span>{progress < 1 ? '第一次使用，正在下载识别模型…' : '正在检查…'}</span>
                <i class="ci-bar">
                  <b style={{ width: `${Math.round(progress * 100)}%` }} />
                </i>
                <small class="mono">{Math.round(progress * 100)}% · 约 23 MB，只下载一次</small>
              </>
            ) : (
              <span>正在检查…</span>
            )}
          </div>
        )}
        {earned && !busy && badge && (
          <span class="seal ci-seal" aria-label={`已折 ${badge.date}`}>
            已折
            <small>{badge.date}</small>
          </span>
        )}
      </div>

      <div class="ci-body">
        {phase === 'pass' && result ? (
          <>
            <p class="ci-title">打卡成功！{planeName}的徽章到手了。</p>
            <p class="ci-msg">
              {FOLD_CHECK_MESSAGES.ok}（把握 {Math.round(result.score * 100)}%）徽章 <b>{count}</b> / {total}
              {streak > 0 ? ` · 连续 ${streak} 天` : ''}
            </p>
            <div class="ci-actions">
              <button type="button" class="btn pri" onClick={share}>
                分享打卡
              </button>
              <a class="btn" href={withBase('/passport/', basePath)}>
                看我的徽章墙
              </a>
            </div>
          </>
        ) : phase === 'fail' && result ? (
          <>
            <p class="ci-title">这张没通过。</p>
            <p class="ci-msg">
              {FOLD_CHECK_MESSAGES[result.reason]}
              {result.reason === 'duplicate' ? '' : `（像纸飞机的把握 ${Math.round(result.score * 100)}%）`}
            </p>
            {pickers('再拍一张')}
          </>
        ) : phase === 'error' ? (
          <>
            <p class="ci-title">没能检查这张照片。</p>
            <p class="ci-msg">{error || '请换一张再试。'}</p>
            {pickers('再试一次')}
          </>
        ) : earned && badge ? (
          <>
            <p class="ci-title">
              {planeName} · {badge.date} 打卡
            </p>
            <p class="ci-msg">
              已收进你的飞行护照（徽章 <b>{count}</b> / {total}）。
              {photoUrl ? '' : '照片只保存在当初拍照的那台设备上。'}
            </p>
            <div class="ci-actions">
              <button type="button" class="btn" disabled={busy} onClick={() => cameraRef.current?.click()}>
                换一张照片
              </button>
              <button type="button" class="btn" onClick={share}>
                分享
              </button>
              <button type="button" class="dl-link" onClick={revoke}>
                {armedRemove ? '再点一次确认撤销' : '撤销徽章'}
              </button>
              <input
                ref={cameraRef}
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => {
                  const input = e.currentTarget as HTMLInputElement;
                  void onFile(input.files?.[0]);
                  input.value = '';
                }}
              />
            </div>
          </>
        ) : busy ? (
          <>
            <p class="ci-title">检查中…</p>
            <p class="ci-msg">识别在你的设备上进行，照片不会上传。</p>
          </>
        ) : (
          <>
            <p class="ci-title">折好了？拍张照打卡</p>
            <p class="ci-msg">
              拍下你折好的{planeName}，认出是纸飞机就能拿到它的徽章（已集 <b>{count}</b> / {total}）。识别在你的设备上进行，照片不会上传。
            </p>
            {pickers('拍照打卡')}
          </>
        )}
        {shareMsg && <p class="ci-msg ci-share">{shareMsg}</p>}
      </div>
    </div>
  );
}
