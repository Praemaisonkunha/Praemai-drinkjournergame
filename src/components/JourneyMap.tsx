import { useEffect, useMemo, useState } from 'react';
import { Gift, Trophy, Sparkles, Lock, Check, Volume2, VolumeX, MapPin } from 'lucide-react';
import {
  ASSETS,
  getMilestoneMeta,
  getZoneNodePositions,
  HYDRATION_TIPS,
  RUNNER_OPTIONS,
  ZONES,
} from '../data/gameData';
import type { RunnerStyle, ZoneId } from '../types';

interface JourneyMapProps {
  currentStep: number;
  activeZone: ZoneId;
  onZoneChange: (zone: ZoneId) => void;
  runnerStyle: RunnerStyle;
  splashKey: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  lastPointsDelta: number | null;
}

/**
 * Builds a smooth Catmull-Rom-like quadratic SVG path through map nodes
 * using viewBox 0..100 coordinates.
 */
function buildCurvePath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    const midX = (prev.x + curr.x) / 2;
    const midY = (prev.y + curr.y) / 2;
    d += ` Q ${prev.x} ${prev.y}, ${midX} ${midY}`;
  }
  const last = points[points.length - 1];
  d += ` T ${last.x} ${last.y}`;
  return d;
}

const SPLASH_PARTICLES = [
  { dx: '-42px', dy: '-30px', size: 10 },
  { dx: '40px', dy: '-34px', size: 9 },
  { dx: '-28px', dy: '-54px', size: 8 },
  { dx: '26px', dy: '-56px', size: 11 },
  { dx: '-48px', dy: '4px', size: 7 },
  { dx: '48px', dy: '8px', size: 7 },
  { dx: '0px', dy: '-62px', size: 9 },
];

export function JourneyMap({
  currentStep,
  activeZone,
  onZoneChange,
  runnerStyle,
  splashKey,
  soundEnabled,
  onToggleSound,
  lastPointsDelta,
}: JourneyMapProps) {
  const [selectedNode, setSelectedNode] = useState<number | null>(null);
  const [imgFailed, setImgFailed] = useState(false);
  const [mascotFailed, setMascotFailed] = useState(false);
  const [isHopping, setIsHopping] = useState(false);

  const zoneDef = useMemo(
    () => ZONES.find((z) => z.id === activeZone) ?? ZONES[0],
    [activeZone],
  );
  const nodes = useMemo(() => getZoneNodePositions(activeZone), [activeZone]);
  const curvePath = useMemo(() => buildCurvePath(nodes), [nodes]);

  // Build completed portion of curve for vivid trail feedback
  const completedNodes = useMemo(() => {
    const reached = nodes.filter((n) => n.step <= currentStep);
    if (reached.length < 2) return [];
    // On starter zone, avoid drawing a completed jump line from 10 to 100 unless at 100
    if (activeZone === 'starter' && currentStep < 100) {
      return reached.filter((n) => n.step <= 10);
    }
    return reached;
  }, [nodes, currentStep, activeZone]);

  const completedCurvePath = useMemo(
    () => buildCurvePath(completedNodes),
    [completedNodes],
  );

  // Locate closest node to display the runner marker when inside this zone
  const markerNode = useMemo(() => {
    const exact = nodes.find((n) => n.step === currentStep);
    if (exact) return exact;
    if (activeZone === 'starter' && currentStep > 10 && currentStep < 100) {
      return nodes.find((n) => n.step === 10) ?? null;
    }
    // For stepped zones (26-50 etc.), snap to highest node <= currentStep
    if (currentStep >= zoneDef.startStep && currentStep <= zoneDef.endStep) {
      const candidates = nodes.filter((n) => n.step <= currentStep);
      return candidates[candidates.length - 1] ?? nodes[0];
    }
    return null;
  }, [nodes, currentStep, activeZone, zoneDef]);

  useEffect(() => {
    if (splashKey > 0) {
      setIsHopping(true);
      const timer = window.setTimeout(() => setIsHopping(false), 450);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [splashKey]);

  const selectedRunnerMeta = RUNNER_OPTIONS.find((r) => r.id === runnerStyle);

  const selectedNodeInfo = useMemo(() => {
    if (selectedNode === null) return null;
    const milestone = getMilestoneMeta(selectedNode);
    const reached = currentStep >= selectedNode;
    const tip = HYDRATION_TIPS[selectedNode % HYDRATION_TIPS.length];
    return { step: selectedNode, milestone, reached, tip };
  }, [selectedNode, currentStep]);

  return (
    <section
      aria-label="แผนที่เส้นทางการดื่มน้ำ"
      className="relative flex flex-col overflow-hidden rounded-3xl bg-white shadow-[0_12px_40px_rgba(14,116,144,0.10)]"
    >
      {/* Zone Switcher Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-white px-4 py-3 sm:px-5">
        <div className="flex items-center gap-1 overflow-x-auto pb-0.5 soft-scroll">
          {ZONES.map((z) => {
            const active = z.id === activeZone;
            const containsCurrent =
              (z.id === 'starter' && (currentStep <= 10 || currentStep === 100)) ||
              (currentStep >= z.startStep && currentStep <= z.endStep);
            return (
              <button
                key={z.id}
                type="button"
                onClick={() => {
                  onZoneChange(z.id);
                  setSelectedNode(null);
                }}
                className={`relative flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0284C7] text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span className="tabular-nums">{z.rangeLabel}</span>
                {containsCurrent && !active && (
                  <MapPin className="h-3 w-3 text-[#0284C7]" aria-label="ตำแหน่งปัจจุบัน" />
                )}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onToggleSound}
          aria-label={soundEnabled ? 'ปิดเสียงเอฟเฟกต์' : 'เปิดเสียงเอฟเฟกต์'}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
        >
          {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
        </button>
      </div>

      {/* Scenic Board Map Stage */}
      <div className="relative h-[500px] w-full overflow-hidden sm:h-[580px] lg:h-[620px]">
        {/* Meadow Backdrop Artwork */}
        {!imgFailed ? (
          <img
            src={ASSETS.meadowBg}
            alt="ทุ่งหญ้าเส้นทางเดินสะสมก้าวจากการดื่มน้ำ"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover object-center select-none"
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-b from-sky-200 via-sky-100 to-emerald-200" />
        )}

        {/* Measured subtle tint veil for crisp stepping-stone contrast */}
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-sky-900/10 via-white/10 to-emerald-950/15"
          aria-hidden="true"
        />

        {/* Zone Title Caption (Clean unboxed floating strip) */}
        <div className="pointer-events-none absolute left-4 top-4 right-4 flex items-start justify-between gap-3">
          <div className="rounded-2xl bg-white/88 px-3.5 py-2 backdrop-blur-sm shadow-sm">
            <p className="font-display text-sm font-semibold text-[#172B3A]">
              {zoneDef.label}
            </p>
            <p className="text-xs text-slate-600">{zoneDef.caption}</p>
          </div>
        </div>

        {/* SVG Winding Path */}
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          {/* Soft stone border trail */}
          <path
            d={curvePath}
            fill="none"
            stroke="rgba(255,255,255,0.82)"
            strokeWidth="3.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Dashed guideline path */}
          <path
            d={curvePath}
            fill="none"
            stroke="rgba(2,132,199,0.42)"
            strokeWidth="0.9"
            strokeDasharray="1.8 1.8"
            strokeLinecap="round"
          />
          {/* Special dashed shortcut indicator 10 -> 100 in Starter Zone */}
          {activeZone === 'starter' && (
            <path
              d="M 58 17 Q 70 10, 81 12"
              fill="none"
              stroke="rgba(168,85,247,0.55)"
              strokeWidth="0.9"
              strokeDasharray="1.4 1.6"
              strokeLinecap="round"
            />
          )}
          {/* Active Completed Path Highlight */}
          {completedCurvePath && (
            <path
              d={completedCurvePath}
              fill="none"
              stroke="#0EA5E9"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
        </svg>

        {/* Interactive Stepping Stone Nodes */}
        {nodes.map((pt) => {
          const milestone = getMilestoneMeta(pt.step);
          const isCurrent = pt.step === currentStep;
          const isCompleted = pt.step <= currentStep && pt.step !== currentStep;
          const isGrand = pt.step === 100;
          const isSelected = selectedNode === pt.step;

          let sizeClass = 'h-11 w-11 sm:h-12 sm:w-12 text-sm';
          let colorClass =
            'bg-white text-[#172B3A] border-[#0EA5E9]/70 hover:border-[#0284C7] hover:scale-105';

          if (isGrand) {
            sizeClass = 'h-14 w-14 sm:h-16 sm:w-16 text-sm';
            colorClass =
              currentStep >= 100
                ? 'bg-gradient-to-br from-amber-300 to-amber-500 text-amber-950 border-white shadow-[0_6px_20px_rgba(245,158,11,0.45)]'
                : 'bg-gradient-to-br from-violet-500 to-purple-700 text-white border-white shadow-[0_6px_18px_rgba(109,40,217,0.35)] hover:scale-105';
          } else if (milestone) {
            sizeClass = 'h-12 w-12 sm:h-14 sm:w-14 text-sm';
            colorClass =
              currentStep >= pt.step
                ? 'bg-amber-400 text-amber-950 border-white shadow-[0_6px_16px_rgba(245,158,11,0.4)]'
                : 'bg-amber-100 text-amber-900 border-amber-500 hover:scale-105';
          } else if (isCurrent) {
            colorClass =
              'bg-[#F43F5E] text-white border-white shadow-[0_6px_18px_rgba(244,63,94,0.42)] scale-110';
          } else if (isCompleted) {
            colorClass =
              'bg-[#0EA5E9] text-white border-white shadow-[0_4px_10px_rgba(14,165,233,0.3)] hover:scale-105';
          }

          return (
            <button
              key={pt.step}
              type="button"
              onClick={() =>
                setSelectedNode((prev) => (prev === pt.step ? null : pt.step))
              }
              style={{ left: `${pt.x}%`, top: `${pt.y}%` }}
              aria-label={`ด่านที่ ${pt.step}${milestone ? ` ${milestone.title}` : ''}`}
              className={`absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border-[3px] font-display font-bold tabular-nums transition-transform duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-400/60 ${sizeClass} ${colorClass} ${
                isSelected ? 'ring-4 ring-[#172B3A]/25' : ''
              }`}
            >
              {isGrand ? (
                <>
                  <Trophy className="h-4 w-4 sm:h-5 sm:w-5" />
                  <span className="text-[11px] leading-none">100</span>
                </>
              ) : milestone ? (
                <>
                  <Gift className="h-4 w-4" />
                  <span className="text-[11px] leading-none">{pt.step}</span>
                </>
              ) : isCompleted && pt.step > 0 ? (
                <span className="flex flex-col items-center leading-none">
                  <span className="text-xs sm:text-sm">{pt.step}</span>
                </span>
              ) : (
                <span>{pt.step}</span>
              )}
            </button>
          );
        })}

        {/* Animated Runner Character Marker */}
        {markerNode && (
          <div
            style={{
              left: `${markerNode.x}%`,
              top: `${markerNode.y - 4.5}%`,
            }}
            className={`pointer-events-none absolute z-20 transition-all duration-300 ease-out ${
              isHopping ? 'animate-hop' : 'animate-gentle-bob'
            }`}
          >
            {/* Splash Particle Burst on Drink */}
            {splashKey > 0 && (
              <div key={splashKey} className="absolute left-1/2 top-1/2">
                {SPLASH_PARTICLES.map((p, i) => (
                  <span
                    key={i}
                    style={
                      {
                        '--dx': p.dx,
                        '--dy': p.dy,
                        width: `${p.size}px`,
                        height: `${p.size}px`,
                      } as React.CSSProperties
                    }
                    className="animate-splash absolute rounded-full bg-sky-300 ring-1 ring-white"
                  />
                ))}
                {lastPointsDelta && (
                  <span className="animate-float-up absolute left-1/2 -top-6 whitespace-nowrap font-display text-sm font-bold text-[#0284C7] drop-shadow-[0_1px_2px_rgba(255,255,255,0.95)] tabular-nums">
                    +{lastPointsDelta} แต้ม
                  </span>
                )}
              </div>
            )}

            <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full border-[3px] border-white bg-white shadow-[0_8px_18px_rgba(14,116,144,0.32)] sm:h-14 sm:w-14">
              {runnerStyle === 'mascot' && !mascotFailed ? (
                <img
                  src={ASSETS.mascotRunner}
                  alt="ตัวละครน้องหยดน้ำ"
                  referrerPolicy="no-referrer"
                  onError={() => setMascotFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="text-2xl sm:text-3xl" role="img" aria-label="ผู้เล่น">
                  {selectedRunnerMeta?.emoji ?? '💧'}
                </span>
              )}
            </div>
            {/* Tiny pointer notch below character */}
            <div className="mx-auto -mt-1 h-2.5 w-2.5 rotate-45 bg-white shadow-sm" />
          </div>
        )}

        {/* Selected Node Details Popover */}
        {selectedNodeInfo && (
          <div className="animate-pop-in absolute bottom-4 left-4 right-4 z-30 flex items-start justify-between gap-3 rounded-2xl bg-white/95 p-4 shadow-lg backdrop-blur-md">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="font-display text-sm font-bold text-[#172B3A] tabular-nums">
                  ด่านที่ {selectedNodeInfo.step}
                </span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600">
                  {selectedNodeInfo.reached ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      เดินถึงแล้ว
                    </>
                  ) : (
                    <>
                      <Lock className="h-3.5 w-3.5 text-slate-400" />
                      ยังไม่ปลดล็อก
                    </>
                  )}
                </span>
              </div>
              {selectedNodeInfo.milestone ? (
                <p className="mt-1 text-xs font-medium text-amber-800 flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-500" />
                  <span>{selectedNodeInfo.milestone.rewardSummary}</span>
                </p>
              ) : (
                <p className="mt-1 text-xs text-slate-600">{selectedNodeInfo.tip}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => setSelectedNode(null)}
              className="shrink-0 rounded-lg px-2.5 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800 cursor-pointer"
            >
              ปิด
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
