import {
  Droplets,
  Flame,
  Gift,
  Heart,
  RotateCcw,
  Trophy,
  Undo2,
  FastForward,
} from 'lucide-react';
import { MAX_STEP, MILESTONES, TIME_SLOTS } from '../data/gameData';
import type { TimeSlot } from '../types';

interface ControlPanelProps {
  currentStep: number;
  points: number;
  hearts: number;
  maxHearts: number;
  streakDays: number;
  todayBottles: number;
  dailyGoalBottles: number;
  bottleSizeMl: number;
  selectedSlot: TimeSlot;
  onSelectSlot: (slot: TimeSlot) => void;
  onDrink: () => void;
  onUndo: () => void;
  canUndo: boolean;
  onJumpToStep: (targetStep: number) => void;
  onOpenRewards: () => void;
  onPlayAgain: () => void;
  statusMessage: string;
}

export function ControlPanel({
  currentStep,
  points,
  hearts,
  maxHearts,
  streakDays,
  todayBottles,
  dailyGoalBottles,
  bottleSizeMl,
  selectedSlot,
  onSelectSlot,
  onDrink,
  onUndo,
  canUndo,
  onJumpToStep,
  onOpenRewards,
  onPlayAgain,
  statusMessage,
}: ControlPanelProps) {
  const activeSlot = TIME_SLOTS.find((s) => s.id === selectedSlot) ?? TIME_SLOTS[0];
  const progressPct = Math.min(100, Math.round((currentStep / MAX_STEP) * 100));
  const dailyPct = Math.min(100, Math.round((todayBottles / dailyGoalBottles) * 100));
  const nextMilestone = MILESTONES.find((m) => m.step > currentStep);
  const stepsToNext = nextMilestone ? nextMilestone.step - currentStep : 0;

  // SVG progress ring geometry
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - dailyPct / 100);

  return (
    <aside className="flex flex-col gap-5">
      {/* Primary Journey Status Card */}
      <div className="rounded-3xl bg-white p-6 shadow-[0_12px_36px_rgba(14,116,144,0.08)]">
        {/* Progress Ring & Headline Metric */}
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500">ความคืบหน้าการเดินทาง</p>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="font-display text-4xl font-bold tracking-tight text-[#172B3A] tabular-nums">
                {currentStep}
              </span>
              <span className="font-display text-base font-medium text-slate-400 tabular-nums">
                / {MAX_STEP} ก้าว
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-600">
              {currentStep >= MAX_STEP
                ? 'พิชิตเป้าหมายครบ 100 ก้าวแล้ว'
                : `อีก ${stepsToNext} ก้าว ถึง${nextMilestone?.shortTitle ?? 'รางวัลใหญ่'}`}
            </p>
          </div>

          <div className="relative flex h-20 w-20 shrink-0 items-center justify-center">
            <svg className="h-20 w-20 -rotate-90" viewBox="0 0 80 80" aria-hidden="true">
              <circle
                cx="40"
                cy="40"
                r={radius}
                fill="none"
                stroke="#E2EEF2"
                strokeWidth="7"
              />
              <circle
                cx="40"
                cy="40"
                r={radius}
                fill="none"
                stroke="#0EA5E9"
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className="transition-all duration-300"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center leading-tight">
              <span className="font-display text-sm font-bold text-[#172B3A] tabular-nums">
                {todayBottles}/{dailyGoalBottles}
              </span>
              <span className="text-[11px] text-slate-500">วันนี้</span>
            </div>
          </div>
        </div>

        {/* Clean Unboxed Progress Bar */}
        <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            style={{ width: `${progressPct}%` }}
            className="h-full rounded-full bg-gradient-to-r from-[#0EA5E9] to-[#10B981] transition-all duration-300"
          />
        </div>

        {/* 3-Column Metrics Divider Row */}
        <div className="mt-5 grid grid-cols-3 divide-x divide-slate-100 border-t border-slate-100 pt-4 text-center">
          <div className="px-2">
            <p className="text-xs text-slate-500">แต้มสะสม</p>
            <p className="mt-0.5 font-display text-lg font-bold text-[#172B3A] tabular-nums">
              {points.toLocaleString('th-TH')}
            </p>
          </div>
          <div className="px-2">
            <div className="flex items-center justify-center gap-1 text-xs text-slate-500">
              <Heart className="h-3.5 w-3.5 fill-[#F43F5E] text-[#F43F5E]" />
              <span>หัวใจ</span>
            </div>
            <p className="mt-0.5 font-display text-lg font-bold text-[#172B3A] tabular-nums">
              {hearts === maxHearts ? 'Full' : `${hearts}/${maxHearts}`}
            </p>
          </div>
          <div className="px-2">
            <div className="flex items-center justify-center gap-1 text-xs text-slate-500">
              <Flame className="h-3.5 w-3.5 text-amber-500" />
              <span>ต่อเนื่อง</span>
            </div>
            <p className="mt-0.5 font-display text-lg font-bold text-[#172B3A] tabular-nums">
              {streakDays} วัน
            </p>
          </div>
        </div>

        {/* Time-of-Day Segmented Selector */}
        <div className="mt-6">
          <div className="mb-2 flex items-center justify-between text-xs text-slate-500">
            <span>ช่วงเวลาที่ดื่ม</span>
            <span className="tabular-nums">ขวดละ {bottleSizeMl} มล.</span>
          </div>
          <div className="grid grid-cols-4 gap-1 rounded-xl bg-slate-100 p-1">
            {TIME_SLOTS.map((slot) => {
              const active = slot.id === selectedSlot;
              return (
                <button
                  key={slot.id}
                  type="button"
                  onClick={() => onSelectSlot(slot.id)}
                  className={`whitespace-nowrap rounded-lg py-2 text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-white text-[#172B3A] shadow-sm'
                      : 'text-slate-600 hover:text-[#172B3A]'
                  }`}
                >
                  {slot.shortLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* Primary Action Button */}
        <div className="mt-4 flex flex-col gap-2.5">
          {currentStep < MAX_STEP ? (
            <button
              type="button"
              onClick={onDrink}
              className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-[#0284C7] px-5 py-3.5 font-display text-base font-semibold text-white shadow-[0_8px_20px_rgba(2,132,199,0.28)] transition-all duration-150 hover:bg-[#0369A1] active:scale-[0.98] cursor-pointer"
            >
              <Droplets className="h-5 w-5" />
              <span className="truncate">{activeSlot.buttonLabel}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onPlayAgain}
              className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-amber-500 px-5 py-3.5 font-display text-base font-semibold text-white shadow-[0_8px_20px_rgba(245,158,11,0.3)] transition-all duration-150 hover:bg-amber-600 active:scale-[0.98] cursor-pointer"
            >
              <RotateCcw className="h-5 w-5" />
              <span>เริ่มรอบใหม่ (Season ถัดไป)</span>
            </button>
          )}

          {/* Status Feedback Line */}
          <p className="min-h-[20px] text-center text-xs font-medium text-[#E11D48]">
            {statusMessage}
          </p>
        </div>

        {/* Secondary Actions: Undo & Quick Demo Shortcuts */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
          <button
            type="button"
            disabled={!canUndo}
            onClick={onUndo}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
          >
            <Undo2 className="h-3.5 w-3.5" />
            <span>ย้อนกลับ</span>
          </button>

          <div className="flex items-center gap-1.5">
            {currentStep < 10 && (
              <button
                type="button"
                onClick={() => onJumpToStep(10)}
                className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1.5 text-xs font-medium text-amber-800 transition-colors hover:bg-amber-100 cursor-pointer"
              >
                <FastForward className="h-3 w-3" />
                <span>ทดลองไปด่าน 10</span>
              </button>
            )}
            {currentStep >= 10 && currentStep < 100 && (
              <button
                type="button"
                onClick={() => onJumpToStep(100)}
                className="inline-flex items-center gap-1 rounded-lg bg-violet-50 px-2.5 py-1.5 text-xs font-medium text-violet-800 transition-colors hover:bg-violet-100 cursor-pointer"
              >
                <FastForward className="h-3 w-3" />
                <span>ทดลองไปด่าน 100</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Compact Milestone Roadmap */}
      <div className="rounded-3xl bg-white p-5 shadow-[0_12px_36px_rgba(14,116,144,0.06)]">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-sm font-semibold text-[#172B3A]">
            เป้าหมายรางวัลระหว่างทาง
          </h2>
          <button
            type="button"
            onClick={onOpenRewards}
            className="text-xs font-medium text-[#0284C7] hover:underline cursor-pointer"
          >
            ดูทั้งหมด
          </button>
        </div>

        <ul className="mt-3 divide-y divide-slate-100">
          {MILESTONES.slice(0, 3).concat(MILESTONES[4]).map((m) => {
            const reached = currentStep >= m.step;
            return (
              <li
                key={m.step}
                className="flex items-center justify-between gap-3 py-2.5 text-sm"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                      reached
                        ? m.isGrandPrize
                          ? 'bg-violet-100 text-violet-700'
                          : 'bg-amber-100 text-amber-700'
                        : 'bg-slate-100 text-slate-400'
                    }`}
                  >
                    {m.isGrandPrize ? (
                      <Trophy className="h-4 w-4" />
                    ) : (
                      <Gift className="h-4 w-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p
                      className={`truncate text-xs font-semibold ${
                        reached ? 'text-[#172B3A]' : 'text-slate-600'
                      }`}
                    >
                      {m.shortTitle}
                    </p>
                    <p className="text-[11px] text-slate-500 tabular-nums">
                      ครบ {m.step} ก้าว
                    </p>
                  </div>
                </div>
                <span
                  className={`shrink-0 text-xs font-medium tabular-nums ${
                    reached ? 'text-emerald-700' : 'text-slate-400'
                  }`}
                >
                  {reached ? 'ปลดล็อกแล้ว' : `อีก ${m.step - currentStep} ก้าว`}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </aside>
  );
}
