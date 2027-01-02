import { useCallback, useEffect, useRef, useState } from 'preact/hooks';
import { flyingPose, type BuiltFold } from '@/engine/fold';
import { downloadCreasePatternPDF } from '@/engine/crease-pattern';
import { Viewer3D, type SheetColors } from '@/engine/viewer3d';
import { loadBuiltPlane } from '@/planes/lazy';

interface Props {
  planeId: string;
  planeName: string;
  planeEn: string;
  simHref: string;
  stepCount: number;
}

type FoldViewMode = 'grid' | 'focus';

function readSheetColors(): SheetColors {
  const cs = getComputedStyle(document.documentElement);
  return {
    front: cs.getPropertyValue('--paper').trim() || '#fdfcf8',
    back: cs.getPropertyValue('--kraft').trim() || '#e2bf85',
    edge: '#1f2735',
  };
}

export default function PlaneDetailInteractive({
  planeId,
  planeName,
  planeEn,
  simHref,
  stepCount,
}: Props) {
  const glRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<Viewer3D | null>(null);
  const builtRef = useRef<BuiltFold | null>(null);
  const curStepRef = useRef<number>(Infinity);
  const modeRef = useRef<FoldViewMode>('grid');

  const [curStep, setCurStep] = useState<number>(Infinity);
  const [noGl, setNoGl] = useState(false);

  const getBuilt = useCallback(async () => {
    if (!builtRef.current) builtRef.current = await loadBuiltPlane(planeId);
    return builtRef.current;
  }, [planeId]);

  const syncFocusPlate = useCallback(
    (stepIdx: number) => {
      const stepsEl = document.getElementById('steps');
      const faFig = document.getElementById('fa-fig');
      const faCap = document.getElementById('fa-cap');
      const faProgress = document.getElementById('fa-progress');
      const faPrev = document.getElementById('fa-prev') as HTMLButtonElement | null;
      const faNext = document.getElementById('fa-next') as HTMLButtonElement | null;
      if (!stepsEl || !faFig || !faCap || !faProgress) return;

      const key = stepIdx === Infinity ? 'done' : String(stepIdx);
      const source = stepsEl.querySelector<HTMLElement>(`[data-step-index="${key}"]`);
      if (source) {
        const fig = source.querySelector('.fig');
        const cap = source.querySelector('.cap');
        faFig.replaceChildren(fig ? fig.cloneNode(true) : document.createTextNode(''));
        faCap.replaceChildren(cap ? cap.cloneNode(true) : document.createTextNode(''));
      }

      faProgress.textContent =
        stepIdx === Infinity ? `完成 · 共 ${stepCount} 步` : `第 ${stepIdx + 1} / ${stepCount} 步`;
      if (faPrev) faPrev.disabled = stepIdx === 0;
      if (faNext) {
        faNext.textContent =
          stepIdx === Infinity
            ? '从头再来'
            : stepIdx >= stepCount - 1
              ? '完成 ✓'
              : '下一步 →';
      }
    },
    [stepCount],
  );

  const markStepCards = useCallback(
    (stepIdx: number) => {
      document.querySelectorAll<HTMLElement>('[data-step-index]').forEach((el) => {
        const i = el.dataset.stepIndex;
        const isCur = (i === 'done' && stepIdx === Infinity) || Number(i) === stepIdx;
        el.classList.toggle('cur', isCur);
      });
      syncFocusPlate(stepIdx);
    },
    [syncFocusPlate],
  );

  const fly = useCallback(async () => {
    curStepRef.current = Infinity;
    setCurStep(Infinity);
    markStepCards(Infinity);
    const viewer = viewerRef.current;
    if (!viewer) return;
    const built = await getBuilt();
    if (viewerRef.current !== viewer) return;
    void viewer.fly((k) => flyingPose(built, k));
  }, [getBuilt, markStepCards]);

  const goStep = useCallback(
    async (i: number) => {
      curStepRef.current = i;
      setCurStep(i);
      markStepCards(i);
      const viewer = viewerRef.current;
      if (!viewer) return;
      const built = await getBuilt();
      if (viewerRef.current !== viewer) return;
      const step = built.steps[i];
      if (!step) return;
      const done = await viewer.play(step.actions);
      if (done && i === built.steps.length - 1 && curStepRef.current === i && modeRef.current === 'grid') {
        window.setTimeout(() => {
          if (curStepRef.current === i && modeRef.current === 'grid') void fly();
        }, 500);
      }
    },
    [fly, getBuilt, markStepCards],
  );

  const stepPrev = useCallback(() => {
    const s = curStepRef.current;
    if (s === Infinity) void goStep(stepCount - 1);
    else if (s > 0) void goStep(s - 1);
  }, [goStep, stepCount]);

  const stepNext = useCallback(() => {
    const s = curStepRef.current;
    if (s === Infinity) void goStep(0);
    else if (s >= stepCount - 1) fly();
    else void goStep(s + 1);
  }, [fly, goStep, stepCount]);

  const stepReplay = useCallback(() => {
    const s = curStepRef.current;
    if (s === Infinity || s < 0) fly();
    else void goStep(s);
  }, [fly, goStep]);

  useEffect(() => {
    const gl = glRef.current;
    if (!gl) return;
    let disposed = false;

    void getBuilt().then((built) => {
      if (disposed || !glRef.current) return;
      try {
        const viewer = new Viewer3D(glRef.current, readSheetColors(), {
          planeView: built.def.cam,
        });
        viewerRef.current = viewer;
        viewer.showPose(flyingPose(built, 1));
        // A step may have been chosen (e.g. via #fold) before the viewer existed.
        if (curStepRef.current !== Infinity) void goStep(curStepRef.current);
      } catch {
        setNoGl(true);
        viewerRef.current = null;
      }
    });

    const stepsEl = document.getElementById('steps');
    const foldAlongEl = document.getElementById('fold-along');
    const faStageEl = document.getElementById('fa-stage');
    const faPrevBtn = document.getElementById('fa-prev');
    const faNextBtn = document.getElementById('fa-next');
    const faReplayBtn = document.getElementById('fa-replay');
    const modeButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-fold-mode]'));

    const applyMode = (nextMode: FoldViewMode) => {
      modeRef.current = nextMode;
      for (const btn of modeButtons) {
        btn.setAttribute('aria-selected', String(btn.dataset.foldMode === nextMode));
      }
      if (stepsEl) stepsEl.hidden = nextMode === 'focus';
      if (foldAlongEl) foldAlongEl.hidden = nextMode !== 'focus';
      if (nextMode === 'focus') {
        if (curStepRef.current === Infinity) {
          void goStep(0);
        } else {
          syncFocusPlate(curStepRef.current);
        }
      }
    };

    const onModeClick = (e: Event) => {
      const btn = e.currentTarget as HTMLButtonElement;
      const nextMode = btn.dataset.foldMode === 'focus' ? 'focus' : 'grid';
      applyMode(nextMode);
    };
    modeButtons.forEach((btn) => btn.addEventListener('click', onModeClick));

    const onStepClick = (e: Event) => {
      const target = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-step-index]');
      if (!target) return;
      const idx = target.dataset.stepIndex;
      if (idx === 'done') fly();
      else if (idx !== undefined) void goStep(Number(idx));
    };
    stepsEl?.addEventListener('click', onStepClick);

    faPrevBtn?.addEventListener('click', stepPrev);
    faNextBtn?.addEventListener('click', stepNext);
    faReplayBtn?.addEventListener('click', stepReplay);

    let touchX = 0;
    let touchY = 0;
    const onTouchStart = (e: TouchEvent) => {
      const t = e.changedTouches[0];
      if (!t) return;
      touchX = t.clientX;
      touchY = t.clientY;
    };
    const onTouchEnd = (e: TouchEvent) => {
      const t = e.changedTouches[0];
      if (!t) return;
      const dx = t.clientX - touchX;
      const dy = t.clientY - touchY;
      if (Math.abs(dx) >= 44 && Math.abs(dx) > Math.abs(dy) * 1.3) {
        if (dx < 0) stepNext();
        else stepPrev();
      }
    };
    faStageEl?.addEventListener('touchstart', onTouchStart, { passive: true });
    faStageEl?.addEventListener('touchend', onTouchEnd, { passive: true });

    const tplBtn = document.getElementById('btpl');
    const tplMsg = document.getElementById('tplmsg');
    const onDownload = async () => {
      if (tplMsg) tplMsg.textContent = '正在生成…';
      try {
        const built = await getBuilt();
        await downloadCreasePatternPDF(built, { name: planeName, en: planeEn });
        if (tplMsg) tplMsg.textContent = '已交给浏览器保存。';
      } catch {
        if (tplMsg) tplMsg.textContent = '没能生成下载，请稍后再试。';
      }
    };
    tplBtn?.addEventListener('click', onDownload);

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.closest('input,textarea,select') || target.isContentEditable)) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepPrev();
      }
    };
    document.addEventListener('keydown', onKeyDown);

    markStepCards(Infinity);
    if (window.location.hash === '#fold') {
      applyMode('focus');
      document.getElementById('fold-along')?.scrollIntoView({ block: 'start' });
    }

    return () => {
      disposed = true;
      modeButtons.forEach((btn) => btn.removeEventListener('click', onModeClick));
      stepsEl?.removeEventListener('click', onStepClick);
      faPrevBtn?.removeEventListener('click', stepPrev);
      faNextBtn?.removeEventListener('click', stepNext);
      faReplayBtn?.removeEventListener('click', stepReplay);
      faStageEl?.removeEventListener('touchstart', onTouchStart);
      faStageEl?.removeEventListener('touchend', onTouchEnd);
      tplBtn?.removeEventListener('click', onDownload);
      document.removeEventListener('keydown', onKeyDown);
      viewerRef.current?.dispose();
      viewerRef.current = null;
    };
  }, [fly, getBuilt, goStep, markStepCards, planeEn, planeName, stepNext, stepPrev, stepReplay, syncFocusPlate]);

  return (
    <div class="stage">
      <div class="gl" ref={glRef}>
        <span class="hint">拖动旋转 · 滚轮/双指缩放</span>
        {noGl && (
          <div class="nogl">这台设备没能打开 3D 视图。右边的步骤图不受影响。</div>
        )}
      </div>
      <div class="ctrl">
        <span class="lbl">
          {curStep === Infinity ? (
            '成品'
          ) : (
            <>
              第 <b>{curStep + 1}</b> / {stepCount} 步
            </>
          )}
        </span>
        <button
          type="button"
          class="btn"
          aria-label="上一步"
          disabled={curStep === 0}
          onClick={stepPrev}
        >
          ◀
        </button>
        <button type="button" class="btn" aria-label="下一步" onClick={stepNext}>
          ▶
        </button>
        <button type="button" class="btn" onClick={stepReplay}>
          重播
        </button>
        <button type="button" class="btn pri" onClick={fly}>
          看成品
        </button>
        <a class="btn" href={simHref}>
          试飞
        </a>
      </div>
    </div>
  );
}
