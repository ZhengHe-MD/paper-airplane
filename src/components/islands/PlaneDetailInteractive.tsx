import { useCallback, useEffect, useRef, useState } from 'preact/hooks';
import { flyingPose, type BuiltFold } from '@/engine/fold';
import { downloadCreasePatternPDF } from '@/engine/crease-pattern';
import { Viewer3D, type PaperColors } from '@/engine/viewer3d';
import { getBuiltPlane, type Plane } from '@/planes';

interface Props {
  planeId: string;
  simHref: string;
  stepCount: number;
}

function readPaperColors(): PaperColors {
  const cs = getComputedStyle(document.documentElement);
  return {
    front: cs.getPropertyValue('--paper').trim() || '#fdfcf8',
    back: cs.getPropertyValue('--kraft').trim() || '#e2bf85',
    edge: '#1f2735',
  };
}

export default function PlaneDetailInteractive({ planeId, simHref, stepCount }: Props) {
  const glRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<Viewer3D | null>(null);
  const builtRef = useRef<BuiltFold<Plane> | null>(null);
  const curStepRef = useRef<number>(Infinity);

  const [curStep, setCurStep] = useState<number>(Infinity);
  const [noGl, setNoGl] = useState(false);

  const getBuilt = useCallback(() => {
    if (!builtRef.current) builtRef.current = getBuiltPlane(planeId);
    return builtRef.current;
  }, [planeId]);

  const markStepCards = useCallback((stepIdx: number) => {
    document.querySelectorAll<HTMLElement>('[data-step-index]').forEach((el) => {
      const i = el.dataset.stepIndex;
      const isCur = (i === 'done' && stepIdx === Infinity) || Number(i) === stepIdx;
      el.classList.toggle('cur', isCur);
    });
  }, []);

  const fly = useCallback(() => {
    curStepRef.current = Infinity;
    setCurStep(Infinity);
    markStepCards(Infinity);
    const viewer = viewerRef.current;
    if (!viewer) return;
    const built = getBuilt();
    void viewer.fly((k) => flyingPose(built, k));
  }, [getBuilt, markStepCards]);

  const goStep = useCallback(
    async (i: number) => {
      curStepRef.current = i;
      setCurStep(i);
      markStepCards(i);
      const viewer = viewerRef.current;
      if (!viewer) return;
      const built = getBuilt();
      const step = built.steps[i];
      if (!step) return;
      const done = await viewer.play(step.actions);
      if (done && i === built.steps.length - 1 && curStepRef.current === i) {
        window.setTimeout(() => {
          if (curStepRef.current === i) fly();
        }, 500);
      }
    },
    [fly, getBuilt, markStepCards],
  );

  useEffect(() => {
    const gl = glRef.current;
    if (!gl) return;
    const built = getBuilt();
    try {
      const viewer = new Viewer3D(gl, readPaperColors(), {
        planeView: built.def.cam,
      });
      viewerRef.current = viewer;
      viewer.showPose(flyingPose(built, 1));
    } catch {
      setNoGl(true);
      viewerRef.current = null;
    }

    const retheme = () => {
      viewerRef.current?.setColors(readPaperColors());
    };
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener('change', retheme);
    const mo = new MutationObserver(retheme);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    const stepsEl = document.getElementById('steps');
    const onStepClick = (e: Event) => {
      const target = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-step-index]');
      if (!target) return;
      const idx = target.dataset.stepIndex;
      if (idx === 'done') fly();
      else if (idx !== undefined) void goStep(Number(idx));
    };
    stepsEl?.addEventListener('click', onStepClick);

    const tplBtn = document.getElementById('btpl');
    const tplMsg = document.getElementById('tplmsg');
    const onDownload = async () => {
      if (tplMsg) tplMsg.textContent = '正在生成…';
      try {
        await downloadCreasePatternPDF(built, { name: built.def.name, en: built.def.en });
        if (tplMsg) tplMsg.textContent = '已交给浏览器保存。';
      } catch {
        if (tplMsg) tplMsg.textContent = '没能生成下载，请稍后再试。';
      }
    };
    tplBtn?.addEventListener('click', onDownload);

    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement | null)?.closest('input,textarea,select')) return;
      if (e.key === 'ArrowRight') {
        const s = curStepRef.current;
        if (s === Infinity) void goStep(0);
        else if (s >= built.steps.length - 1) fly();
        else void goStep(s + 1);
      } else if (e.key === 'ArrowLeft') {
        const s = curStepRef.current;
        if (s === Infinity) void goStep(built.steps.length - 1);
        else if (s > 0) void goStep(s - 1);
      }
    };
    document.addEventListener('keydown', onKeyDown);

    markStepCards(Infinity);

    return () => {
      mq.removeEventListener('change', retheme);
      mo.disconnect();
      stepsEl?.removeEventListener('click', onStepClick);
      tplBtn?.removeEventListener('click', onDownload);
      document.removeEventListener('keydown', onKeyDown);
      viewerRef.current?.dispose();
      viewerRef.current = null;
    };
  }, [fly, getBuilt, goStep, markStepCards]);

  const handlePrev = () => {
    if (curStep === Infinity) void goStep(stepCount - 1);
    else if (curStep > 0) void goStep(curStep - 1);
    else void goStep(0);
  };

  const handleNext = () => {
    if (curStep === Infinity) void goStep(0);
    else if (curStep >= stepCount - 1) fly();
    else void goStep(curStep + 1);
  };

  const handleReplay = () => {
    if (curStep === Infinity || curStep < 0) fly();
    else void goStep(curStep);
  };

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
          onClick={handlePrev}
        >
          ◀
        </button>
        <button type="button" class="btn" aria-label="下一步" onClick={handleNext}>
          ▶
        </button>
        <button type="button" class="btn" onClick={handleReplay}>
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
