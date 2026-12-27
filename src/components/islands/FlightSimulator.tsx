import { useCallback, useEffect, useRef, useState } from 'preact/hooks';
import {
  buildAeroBody,
  describeBody,
  diagnoseFlight,
  setControls,
  simulateFlight,
  trimStatic,
  type AeroBody,
  type AeroControls,
  type FlightSimulationResult,
  type LaunchParams,
  type StaticTrimResult,
} from '@/engine/aero';
import { FlightScene, type CameraMode, type FrameReadout } from '@/engine/flight-scene';
import {
  SIM_BOUNDS,
  SIM_GSM_OPTIONS,
  SIM_PRESETS,
  parseSimSearchParams,
  type SimLaunchState,
  type SimPreset,
} from '@/lib/sim-params';
import { planeUrl } from '@/lib/url';
import { FLIGHT_PURPOSES, PLANES, getFlyingPose } from '@/planes';

const PRESET_BUTTONS: readonly SimPreset[] = SIM_PRESETS.filter((p) => p.showButton);

const LAUNCH_SLIDERS: [keyof SimLaunchState, string, number, number, number, string][] = [
  ['h', '高度', SIM_BOUNDS.h[0], SIM_BOUNDS.h[1], 0.1, 'm'],
  ['v', '速度', SIM_BOUNDS.v[0], SIM_BOUNDS.v[1], 0.5, 'm/s'],
  ['theta', '仰角', SIM_BOUNDS.theta[0], SIM_BOUNDS.theta[1], 1, '°'],
  ['alpha', '迎角', SIM_BOUNDS.alpha[0], SIM_BOUNDS.alpha[1], 0.5, '°'],
  ['bank', '倾斜', SIM_BOUNDS.bank[0], SIM_BOUNDS.bank[1], 5, '°'],
];

const CTL_SLIDERS: [keyof AeroControls, string, number, number, number, string][] = [
  ['elev', '后缘上翘', SIM_BOUNDS.elev[0], SIM_BOUNDS.elev[1], 0.5, '°'],
  ['ail', '左右差', SIM_BOUNDS.ail[0], SIM_BOUNDS.ail[1], 0.5, '°'],
  ['rud', '方向舵', SIM_BOUNDS.rud[0], SIM_BOUNDS.rud[1], 1, '°'],
];

interface CompareRow {
  id: string;
  name: string;
  purpose: string;
  elev: number;
  r: FlightSimulationResult;
  shortLabel: string;
  color: string;
}

interface Props {
  backHref: string;
  basePath?: string;
}

function formatSliderVal(key: string, val: number, unit: string): string {
  if (unit === '°') {
    const plus = val > 0 && key !== 'theta' && key !== 'alpha' && key !== 'h' ? '+' : '';
    return `${plus}${val}°`;
  }
  return `${val} ${unit}`;
}

function formatTrimMsg(r: StaticTrimResult, isDefault = false): string {
  return r.clamped
    ? `${isDefault ? '默认' : ''}后缘 ${r.elev}°：这架飞机在 ${r.v.toFixed(1)} m/s 撑不住自己的重量，只能配到失速前的迎角 ${r.alpha.toFixed(0)}°，它得飞得更快。`
    : `${isDefault ? '默认' : ''}后缘 ${r.elev}°：让它以 ${r.v.toFixed(1)} m/s、迎角 ${r.alpha.toFixed(0)}° 平飞时升力正好等于重力。`;
}

function ghostColor(i: number, n: number): string {
  return `hsl(${Math.round((i * 360) / n)}, 55%, 42%)`;
}

export default function FlightSimulator({ backHref, basePath = '/' }: Props) {
  const glRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<FlightScene | null>(null);
  const bodyRef = useRef<AeroBody | null>(null);
  const runRef = useRef<FlightSimulationResult | null>(null);
  const playTRef = useRef(0);
  const playingRef = useRef(false);
  const speedRef = useRef(1);
  const windRef = useRef(0);
  const rafRef = useRef(0);
  const lastFrameRef = useRef(0);
  const timerRef = useRef<number | undefined>(undefined);

  const [noGl, setNoGl] = useState(false);
  const [planeId, setPlaneId] = useState<string>('dart');
  const [launch, setLaunch] = useState<SimLaunchState>({
    h: SIM_PRESETS[0]!.h,
    v: SIM_PRESETS[0]!.v,
    theta: SIM_PRESETS[0]!.theta,
    alpha: SIM_PRESETS[0]!.alpha,
    bank: SIM_PRESETS[0]!.bank,
  });
  const [ctl, setCtl] = useState<AeroControls>({ elev: 0, ail: 0, rud: 0 });
  const [gsm, setGsm] = useState<number>(80);
  const [wind, setWind] = useState<number>(0);
  const [camMode, setCamMode] = useState<CameraMode>('chase');
  const [playing, setPlaying] = useState(false);
  const [playT, setPlayT] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [showForces, setShowForces] = useState(true);
  const [trimMsg, setTrimMsg] = useState('');
  const [hud, setHud] = useState<FrameReadout | null>(null);
  const [runResult, setRunResult] = useState<FlightSimulationResult | null>(null);
  const [bodyInfo, setBodyInfo] = useState<AeroBody | null>(null);
  const [busy, setBusy] = useState(false);
  const [compareRows, setCompareRows] = useState<CompareRow[] | null>(null);
  const [compareSort, setCompareSort] = useState<'distance' | 'time' | 'maxH' | 'glide'>('distance');
  const [compareStatus, setCompareStatus] = useState<string>('');
  const [compareLaunch, setCompareLaunch] = useState<SimLaunchState | null>(null);

  const runSimulation = useCallback(
    (nextLaunch: SimLaunchState, nextCtl: AeroControls, nextWind: number) => {
      const body = bodyRef.current;
      const scene = sceneRef.current;
      if (!body || !scene) return;
      setControls(body, nextCtl);
      const res = simulateFlight(body, nextLaunch as LaunchParams, { wind: [-nextWind, 0, 0] });
      runRef.current = res;
      scene.setRun(res, nextLaunch);
      playTRef.current = 0;
      playingRef.current = true;
      setPlaying(true);
      setPlayT(0);
      setRunResult(res);
    },
    [],
  );

  const scheduleRun = useCallback(
    (nextLaunch: SimLaunchState, nextCtl: AeroControls, nextWind: number) => {
      window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => runSimulation(nextLaunch, nextCtl, nextWind), 90);
    },
    [runSimulation],
  );

  const selectPlane = useCallback(
    (
      id: string,
      currentLaunch: SimLaunchState,
      currentGsm: number,
      currentWind: number,
      explicitCtl?: Partial<AeroControls>,
    ) => {
      const valid = PLANES.some((p) => p.id === id) ? id : 'dart';
      setPlaneId(valid);
      const body = buildAeroBody(getFlyingPose(valid, 1), { gsm: currentGsm });
      bodyRef.current = body;
      setBodyInfo(body);
      const tr = explicitCtl?.elev === undefined ? trimStatic(body) : null;
      const nextCtl: AeroControls = {
        elev: explicitCtl?.elev ?? tr!.elev,
        ail: explicitCtl?.ail ?? 0,
        rud: explicitCtl?.rud ?? 0,
      };
      setTrimMsg(
        tr ? formatTrimMsg(tr, true) : `已载入预设后缘 ${nextCtl.elev}°。`,
      );
      setCtl(nextCtl);
      sceneRef.current?.setBody(body);
      sceneRef.current?.setMode('chase');
      setCamMode('chase');
      runSimulation(currentLaunch, nextCtl, currentWind);
      const url = new URL(window.location.href);
      url.searchParams.set('plane', valid);
      if (explicitCtl === undefined) {
        url.searchParams.delete('preset');
        url.searchParams.delete('elev');
        url.searchParams.delete('ail');
        url.searchParams.delete('rud');
      }
      window.history.replaceState(null, '', url.toString());
    },
    [runSimulation],
  );

  useEffect(() => {
    const gl = glRef.current;
    if (!gl) return;
    let scene: FlightScene;
    try {
      scene = new FlightScene(gl);
    } catch {
      setNoGl(true);
      return;
    }
    sceneRef.current = scene;
    scene.onMode = (m) => setCamMode(m);

    const parsed = parseSimSearchParams(
      window.location.search,
      PLANES.map((p) => p.id),
    );
    setLaunch(parsed.launch);
    setGsm(parsed.gsm);
    setWind(parsed.wind);
    windRef.current = parsed.wind;
    selectPlane(parsed.planeId, parsed.launch, parsed.gsm, parsed.wind, {
      elev: parsed.elev,
      ail: parsed.ail,
      rud: parsed.rud,
    });

    const tick = (now: number) => {
      rafRef.current = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - (lastFrameRef.current || now)) / 1000);
      lastFrameRef.current = now;
      const r = runRef.current;
      if (!r) return;
      if (playingRef.current) {
        playTRef.current += dt * speedRef.current;
        if (playTRef.current >= r.time) {
          playTRef.current = r.time;
          playingRef.current = false;
          setPlaying(false);
        }
      }
      const frame = scene.showAt(playTRef.current, dt, { wind: [-windRef.current, 0, 0] });
      setPlayT(playTRef.current);
      if (frame) setHud(frame);
    };
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      window.clearTimeout(timerRef.current);
      cancelAnimationFrame(rafRef.current);
      scene.dispose();
      sceneRef.current = null;
    };
  }, [selectPlane]);

  const handleLaunchChange = (key: keyof SimLaunchState, value: number) => {
    const next = { ...launch, [key]: value };
    setLaunch(next);
    scheduleRun(next, ctl, wind);
  };

  const handleCtlChange = (key: keyof AeroControls, value: number) => {
    const next = { ...ctl, [key]: value };
    setCtl(next);
    scheduleRun(launch, next, wind);
  };

  const handleWindChange = (value: number) => {
    setWind(value);
    windRef.current = value;
    scheduleRun(launch, ctl, value);
  };

  const handleGsmChange = (nextGsm: number) => {
    setGsm(nextGsm);
    const body = buildAeroBody(getFlyingPose(planeId, 1), { gsm: nextGsm });
    bodyRef.current = body;
    setBodyInfo(body);
    sceneRef.current?.setBody(body);
    runSimulation(launch, ctl, wind);
  };

  const handlePreset = (p: SimPreset) => {
    const next: SimLaunchState = { h: p.h, v: p.v, theta: p.theta, alpha: p.alpha, bank: p.bank };
    setLaunch(next);
    runSimulation(next, ctl, wind);
  };

  const handleStaticTrim = () => {
    if (!bodyRef.current) return;
    const r = trimStatic(bodyRef.current);
    const nextCtl = { ...ctl, elev: r.elev };
    setCtl(nextCtl);
    setTrimMsg(formatTrimMsg(r));
    runSimulation(launch, nextCtl, wind);
  };

  const handleSweep = (objective: 'distance' | 'time') => {
    if (busy || !bodyRef.current) return;
    setBusy(true);
    const body = bodyRef.current;
    const keep = { ...ctl };
    const score = (r: FlightSimulationResult) => (objective === 'time' ? r.time : r.distance);
    const trial = (e: number) => {
      setControls(body, { ...keep, elev: e });
      const r = simulateFlight(body, launch, { wind: [-wind, 0, 0] });
      return { e, r, s: score(r) };
    };
    const coarse: number[] = [];
    for (let e = -10; e <= 40; e += 5) coarse.push(e);
    let best: { e: number; r: FlightSimulationResult; s: number } | null = null;
    setTrimMsg('正在试不同的后缘角…');
    let i = 0;
    const runCoarse = () => {
      if (i < coarse.length) {
        const e = coarse[i++]!;
        const t = trial(e);
        if (!best || t.s > best.s) best = t;
        setTrimMsg(`正在试后缘 ${e}°…`);
        window.setTimeout(runCoarse, 0);
        return;
      }
      const fine = [best!.e - 2.5, best!.e - 1, best!.e + 1, best!.e + 2.5];
      let j = 0;
      const runFine = () => {
        if (j < fine.length) {
          const t = trial(fine[j++]!);
          if (t.s > best!.s) best = t;
          window.setTimeout(runFine, 0);
          return;
        }
        const bestElev = Math.round(best!.e * 2) / 2;
        const nextCtl = { ...keep, elev: bestElev };
        setCtl(nextCtl);
        setTrimMsg(
          objective === 'time'
            ? `这样出手，后缘 ${bestElev}° 时滞空最久：${best!.r.time.toFixed(1)} s。`
            : `这样出手，后缘 ${bestElev}° 时飞得最远：${best!.r.distance.toFixed(1)} m。`,
        );
        setBusy(false);
        runSimulation(launch, nextCtl, wind);
      };
      runFine();
    };
    runCoarse();
  };

  const handleCompare = () => {
    if (busy) return;
    setBusy(true);
    setCompareRows([]);
    setCompareLaunch({ ...launch });
    setCompareStatus('正在让所有飞机依次起飞…');
    const rows: CompareRow[] = [];
    let i = 0;
    const step = () => {
      if (i < PLANES.length) {
        const p = PLANES[i]!;
        const body = buildAeroBody(getFlyingPose(p.id, 1), { gsm });
        const tr = trimStatic(body);
        const r = simulateFlight(body, launch, { wind: [-wind, 0, 0] });
        const diag = diagnoseFlight(r, body);
        rows.push({
          id: p.id,
          name: p.name,
          purpose: FLIGHT_PURPOSES.find((x) => x.id === p.purpose)!.name,
          elev: tr.elev,
          r,
          shortLabel: diag.shortLabel,
          color: ghostColor(i, PLANES.length),
        });
        i++;
        setCompareStatus(`正在让所有飞机依次起飞… ${i} / ${PLANES.length}`);
        window.setTimeout(step, 0);
        return;
      }
      rows.sort((a, b) => b.r.distance - a.r.distance);
      setCompareRows(rows);
      setCompareStatus('');
      sceneRef.current?.setGhosts(rows.map((x) => ({ samples: x.r.samples, color: x.color })));
      setBusy(false);
    };
    step();
  };

  if (noGl) {
    return (
      <div>
        <a class="back" href={backHref}>
          ← 回到目录
        </a>
        <p class="nogl" style={{ padding: '40px 0' }}>
          这台设备没能打开 3D 视图，模拟器需要 WebGL。
        </p>
      </div>
    );
  }

  const desc = bodyInfo ? describeBody(bodyInfo) : null;
  const diag = runResult && bodyInfo ? diagnoseFlight(runResult, bodyInfo) : null;

  return (
    <div class="simview">
      <div class="sec-rule">
        <h1>试飞模拟器</h1>
      </div>
      <div class="sgrid">
        <div class="sstage">
          <div class="sgl" ref={glRef}>
            <div class="hud mono">
              {hud && (
                <>
                  <span>
                    距离 <b>{hud.dist.toFixed(1)}</b> m
                  </span>
                  <span>
                    高度 <b>{hud.h.toFixed(2)}</b> m
                  </span>
                  <span>
                    速度 <b>{hud.V.toFixed(1)}</b> m/s
                  </span>
                  <span>
                    迎角 <b>{hud.alpha.toFixed(0)}°</b>
                  </span>
                  <span>
                    俯仰 <b>{hud.pitch.toFixed(0)}°</b>
                  </span>
                  {Math.abs(hud.bank) > 3 && (
                    <span>
                      倾斜 <b>{hud.bank.toFixed(0)}°</b>
                    </span>
                  )}
                </>
              )}
            </div>
            <div class="cams">
              {(
                [
                  ['chase', '跟随'],
                  ['side', '侧面'],
                  ['top', '俯视'],
                  ['all', '全程'],
                ] as const
              ).map(([m, label]) => (
                <button
                  type="button"
                  key={m}
                  class={camMode === m ? 'on' : ''}
                  onClick={() => {
                    sceneRef.current?.setMode(m);
                    setCamMode(m);
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
            <div class="hint">拖动可自由转视角 · 滚轮缩放</div>
          </div>

          <div class="sbar">
            <button
              type="button"
              class="btn pri"
              onClick={() => {
                playTRef.current = 0;
                playingRef.current = true;
                setPlaying(true);
              }}
            >
              再扔一次
            </button>
            <button
              type="button"
              class="btn"
              aria-label="暂停或继续"
              onClick={() => {
                const next = !playingRef.current;
                if (next && runRef.current && playTRef.current >= runRef.current.time) {
                  playTRef.current = 0;
                }
                playingRef.current = next;
                setPlaying(next);
              }}
            >
              {playing ? '⏸' : '▶'}
            </button>
            <input
              type="range"
              min="0"
              max="1000"
              aria-label="回放时间"
              value={
                runResult
                  ? Math.round((playT / Math.max(runResult.time, 1e-6)) * 1000)
                  : 0
              }
              onInput={(e) => {
                if (!runRef.current) return;
                playingRef.current = false;
                setPlaying(false);
                const val = Number((e.target as HTMLInputElement).value);
                playTRef.current = (val / 1000) * runRef.current.time;
                setPlayT(playTRef.current);
              }}
            />
            <span class="mono" id="stime">
              {playT.toFixed(2)} s
            </span>
            <select
              aria-label="回放速度"
              value={String(speed)}
              onChange={(e) => {
                const v = Number((e.target as HTMLSelectElement).value);
                speedRef.current = v;
                setSpeed(v);
              }}
            >
              <option value="0.25">0.25×</option>
              <option value="0.5">0.5×</option>
              <option value="1">1×</option>
              <option value="2">2×</option>
            </select>
            <label class="chk">
              <input
                type="checkbox"
                checked={showForces}
                onChange={(e) => {
                  const v = (e.target as HTMLInputElement).checked;
                  setShowForces(v);
                  if (sceneRef.current) sceneRef.current.showForces = v;
                }}
              />
              显示力
            </label>
          </div>

          {runResult && diag && (
            <div class="sresult">
              <div class="big">
                飞了 <b>{runResult.distance.toFixed(1)}</b> m，滞空{' '}
                <b>{runResult.time.toFixed(1)}</b> s
              </div>
              <div class="kv">
                <span>
                  滑翔比 <b>{runResult.glide.toFixed(1)}</b>
                </span>
                <span>
                  最高 <b>{runResult.maxH.toFixed(1)}</b> m
                </span>
                <span>
                  最快 <b>{runResult.maxV.toFixed(1)}</b> m/s
                </span>
                <span>
                  落地 <b>{runResult.vLand.toFixed(1)}</b> m/s
                </span>
                {Math.abs(runResult.side) > 0.5 && (
                  <span>
                    偏到{runResult.side > 0 ? '右' : '左'}边{' '}
                    <b>{Math.abs(runResult.side).toFixed(1)}</b> m
                  </span>
                )}
                <span>
                  迎角范围 <b>{runResult.minAlpha.toFixed(0)}°</b> 到{' '}
                  <b>{runResult.maxAlpha.toFixed(0)}°</b>
                </span>
              </div>
              <p class="diag">{diag.message}</p>
            </div>
          )}
        </div>

        <aside class="spanel">
          <div class="sfs">
            <div class="sfs-head">
              <label for="splane" class="flab">
                机型
              </label>
              <a class="inline-more" href={planeUrl(planeId, basePath)}>
                看折法 →
              </a>
            </div>
            <select
              id="splane"
              value={planeId}
              onChange={(e) =>
                selectPlane((e.target as HTMLSelectElement).value, launch, gsm, wind)
              }
            >
              {FLIGHT_PURPOSES.map((pu) => (
                <optgroup key={pu.id} label={pu.name}>
                  {PLANES.filter((p) => p.purpose === pu.id).map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>

          <fieldset class="sfs">
            <legend>出手</legend>
            <div class="presets">
              {PRESET_BUTTONS.map((p) => (
                <button type="button" key={p.id} onClick={() => handlePreset(p)}>
                  {p.name}
                </button>
              ))}
            </div>
            {LAUNCH_SLIDERS.map(([key, label, min, max, step, unit]) => (
              <div class="sl" key={key}>
                <label for={`s-launch-${key}`}>{label}</label>
                <input
                  type="range"
                  id={`s-launch-${key}`}
                  min={min}
                  max={max}
                  step={step}
                  value={launch[key]}
                  onInput={(e) =>
                    handleLaunchChange(key, Number((e.target as HTMLInputElement).value))
                  }
                />
                <output class="mono" for={`s-launch-${key}`}>
                  {formatSliderVal(key, launch[key], unit)}
                </output>
              </div>
            ))}
          </fieldset>

          <fieldset class="sfs">
            <legend>调校</legend>
            {CTL_SLIDERS.map(([key, label, min, max, step, unit]) => (
              <div class="sl" key={key}>
                <label for={`s-ctl-${key}`}>{label}</label>
                <input
                  type="range"
                  id={`s-ctl-${key}`}
                  min={min}
                  max={max}
                  step={step}
                  value={ctl[key]}
                  onInput={(e) =>
                    handleCtlChange(key, Number((e.target as HTMLInputElement).value))
                  }
                />
                <output class="mono" for={`s-ctl-${key}`}>
                  {formatSliderVal(key, ctl[key], unit)}
                </output>
              </div>
            ))}
            <div class="srow">
              <button type="button" class="btn" disabled={busy} onClick={handleStaticTrim}>
                配平到滑翔速度
              </button>
              <button
                type="button"
                class="btn"
                disabled={busy}
                onClick={() => handleSweep('distance')}
              >
                自动找最远
              </button>
              <button
                type="button"
                class="btn"
                disabled={busy}
                onClick={() => handleSweep('time')}
              >
                自动找最久
              </button>
            </div>
            <div class="msg" role="status">
              {trimMsg}
            </div>
          </fieldset>

          <fieldset class="sfs">
            <legend>环境</legend>
            <div class="sl">
              <label for="sgsm">纸重</label>
              <select
                id="sgsm"
                value={String(gsm)}
                onChange={(e) => handleGsmChange(Number((e.target as HTMLSelectElement).value))}
              >
                {SIM_GSM_OPTIONS.map((g) => (
                  <option key={g} value={String(g)}>
                    {g} g/m²
                  </option>
                ))}
              </select>
              <span />
            </div>
            <div class="sl">
              <label for="s-env-wind">逆风</label>
              <input
                type="range"
                id="s-env-wind"
                min={SIM_BOUNDS.wind[0]}
                max={SIM_BOUNDS.wind[1]}
                step={0.5}
                value={wind}
                onInput={(e) => handleWindChange(Number((e.target as HTMLInputElement).value))}
              />
              <output class="mono" for="s-env-wind">
                {`${wind} m/s`}
              </output>
            </div>
          </fieldset>

          <button type="button" class="btn" disabled={busy} onClick={handleCompare}>
            全部机型同条件比一比
          </button>

          {desc && bodyInfo && (
            <details class="snotes">
              <summary>模型怎么算的</summary>
              <div>
                <p>
                  这架飞机的飞行姿态几何被拆成 <b>{desc.panels}</b> 个共面面板（{desc.wings}{' '}
                  个翼面、{desc.fins} 个立面），叠在一起的纸层只算一次受风面积。面板再沿展向切成{' '}
                  <b>{desc.strips}</b> 条平板条带，其中 {desc.flaps} 条后缘可以弯。机翼受风面积{' '}
                  {desc.Sw.toFixed(0)} cm²，展弦比 {desc.ar.toFixed(2)}，质量{' '}
                  {desc.mass.toFixed(1)} g，翼载 {desc.loading.toFixed(1)} N/m²。
                  {Math.abs(bodyInfo.tilt) > 1
                    ? `机翼相对龙骨底边有 ${bodyInfo.tilt.toFixed(0)}° 的安装角，迎角按机翼算。`
                    : ''}
                </p>
                <p>
                  每条平板上的法向力由两段拼起来：小迎角用有限翼展的升力线斜率（Helmbold
                  公式，展弦比越小斜率越低），低展弦比再加一项前缘涡升力；超过失速角后按分离流的平板数据。短翼失速晚，这一点也在里面。摩擦力沿气流方向，压心从四分之一弦长向半弦移动。后缘上翘、左右差、方向舵按几何做成转过角度的小襟片，和其他条带一样算力。弯起的后缘还会改变前面整条弦的弯度，按薄翼理论的襟片效率算。折痕不是刚性的：动压到
                  90 Pa（约 12 m/s）时弯起的后缘只剩一半角度；再快，翼根折痕也扛不住，机翼从 60
                  Pa 起向上合拢，到 220 Pa（约 19
                  m/s）几乎合拢成一片。所以用力扔出去的飞机先是收着翅膀往上冲，速度掉下来机翼才张开、后缘才重新起作用，这正是真纸飞机的脾气。
                </p>
                <p>
                  质量和惯量按纸的面密度对每一片纸积分，刚体用四元数和四阶龙格库塔积分，每秒八百步，碰到地面就停。没算的东西：机翼本身的变形、层间的空气、翼面之间的干扰、纸筒那种环翼的特殊效应。平板模型算出的滑翔比偏保守，大约
                  3 到 4，真飞机折得好能到 5 以上。所以趋势可信，具体米数别太当真。
                </p>
              </div>
            </details>
          )}
        </aside>
      </div>

      {(compareStatus || (compareRows && compareRows.length > 0)) && (
        <div class="scmp">
          {compareStatus ? (
            <p class="msg">{compareStatus}</p>
          ) : (
            compareRows &&
            compareLaunch && (
              <>
                <div class="sec-h">
                  <h2>同条件比一比</h2>
                  <small>
                    {compareLaunch.h} m · {compareLaunch.v} m/s · {compareLaunch.theta}° ·
                    各用自己的滑翔配平
                  </small>
                </div>
                <p class="msg">
                  每架都先配平到自己的滑翔速度（升力等于重力、俯仰平衡），再用上面同样的出手参数扔出去。轨迹画在场景里，选“全程”视角看得全。点一行换到那架飞机。
                </p>
                <table>
                  <thead>
                    <tr>
                      <th>机型</th>
                      <th>用途</th>
                      <th class="num" style={{ cursor: 'pointer' }} onClick={() => setCompareSort('distance')}>
                        距离{compareSort === 'distance' ? ' ↓' : ''}
                      </th>
                      <th class="num" style={{ cursor: 'pointer' }} onClick={() => setCompareSort('time')}>
                        滞空{compareSort === 'time' ? ' ↓' : ''}
                      </th>
                      <th class="num" style={{ cursor: 'pointer' }} onClick={() => setCompareSort('maxH')}>
                        最高{compareSort === 'maxH' ? ' ↓' : ''}
                      </th>
                      <th class="num" style={{ cursor: 'pointer' }} onClick={() => setCompareSort('glide')}>
                        滑翔比{compareSort === 'glide' ? ' ↓' : ''}
                      </th>
                      <th class="num">后缘</th>
                      <th>结果</th>
                    </tr>
                  </thead>
                  <tbody>
                    {compareRows
                      .slice()
                      .sort((a, b) => b.r[compareSort] - a.r[compareSort])
                      .map((x) => (
                      <tr
                        key={x.id}
                        class={x.id === planeId ? 'cur' : ''}
                        onClick={() => selectPlane(x.id, launch, gsm, wind)}
                      >
                        <td>
                          <i class="sw" style={{ background: x.color }} />
                          {x.name}
                        </td>
                        <td>{x.purpose}</td>
                        <td class="num">{x.r.distance.toFixed(1)} m</td>
                        <td class="num">{x.r.time.toFixed(1)} s</td>
                        <td class="num">{x.r.maxH.toFixed(1)} m</td>
                        <td class="num">{x.r.glide.toFixed(1)}</td>
                        <td class="num">{x.elev}°</td>
                        <td>{x.shortLabel}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div class="srow">
                  <button
                    type="button"
                    class="btn"
                    onClick={() => {
                      sceneRef.current?.setGhosts(null);
                      setCompareRows(null);
                    }}
                  >
                    清掉轨迹
                  </button>
                </div>
              </>
            )
          )}
        </div>
      )}
    </div>
  );
}
