import { useEffect } from 'preact/hooks';

export interface PrototypeVariantMeta {
  key: string;
  label: string;
}

interface Props {
  variants: readonly PrototypeVariantMeta[];
  current: string;
  onSelect: (key: string) => void;
}

export default function PrototypeSwitcher({ variants, current, onSelect }: Props) {
  if (!import.meta.env.DEV) return null;

  const idx = Math.max(
    0,
    variants.findIndex((v) => v.key === current),
  );
  const active = variants[idx] ?? variants[0]!;

  const cycle = (delta: number) => {
    const next = variants[(idx + delta + variants.length) % variants.length]!;
    onSelect(next.key);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.closest('input, textarea, select') || target.isContentEditable)) {
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        cycle(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        cycle(1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [idx, variants]);

  return (
    <div class="proto-switcher" role="region" aria-label="原型方案切换">
      <button
        type="button"
        class="proto-sw-btn"
        aria-label="上一个方案"
        onClick={() => cycle(-1)}
      >
        ←
      </button>
      <div class="proto-sw-label" aria-live="polite">
        <span class="proto-sw-key">{active.key}</span>
        <span class="proto-sw-sep">—</span>
        <span>{active.label}</span>
        <span class="proto-sw-count">
          {idx + 1}/{variants.length}
        </span>
      </div>
      <button
        type="button"
        class="proto-sw-btn"
        aria-label="下一个方案"
        onClick={() => cycle(1)}
      >
        →
      </button>
    </div>
  );
}
