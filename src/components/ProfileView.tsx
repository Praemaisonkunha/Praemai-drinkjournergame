import { useState } from 'react';
import { Volume2, VolumeX, RotateCcw, Check } from 'lucide-react';
import { ASSETS, RUNNER_OPTIONS } from '../data/gameData';
import type { PlayerProfile, RunnerStyle } from '../types';

interface ProfileViewProps {
  profile: PlayerProfile;
  season: number;
  currentStep: number;
  points: number;
  onUpdateProfile: (next: Partial<PlayerProfile>) => void;
  onResetAll: () => void;
}

const GOAL_OPTIONS = [4, 6, 8, 10];
const BOTTLE_SIZES = [250, 350, 500, 600];

export function ProfileView({
  profile,
  season,
  currentStep,
  points,
  onUpdateProfile,
  onResetAll,
}: ProfileViewProps) {
  const [nameInput, setNameInput] = useState(profile.name);
  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = nameInput.trim() || 'นักดื่มน้ำสายเฮลท์ตี้';
    onUpdateProfile({ name: cleaned });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1800);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Identity Overview Card */}
      <section className="flex flex-col items-center rounded-3xl bg-white p-6 text-center shadow-[0_12px_36px_rgba(14,116,144,0.08)] sm:p-8 lg:col-span-5">
        <div className="h-28 w-28 overflow-hidden rounded-full border-4 border-sky-100 bg-sky-50">
          {!avatarFailed ? (
            <img
              src={ASSETS.avatarProfile}
              alt="รูปโปรไฟล์ผู้เล่น"
              referrerPolicy="no-referrer"
              onError={() => setAvatarFailed(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-4xl">
              💧
            </div>
          )}
        </div>

        <h1 className="mt-4 font-display text-xl font-bold text-[#172B3A]">
          {profile.name}
        </h1>
        <p className="mt-1 text-xs text-slate-500 tabular-nums">
          Season {season} · ด่านที่ {currentStep} / 100
        </p>

        <div className="mt-6 grid w-full grid-cols-2 divide-x divide-slate-100 border-t border-slate-100 pt-5">
          <div>
            <p className="text-xs text-slate-500">แต้มสะสม</p>
            <p className="mt-0.5 font-display text-xl font-bold text-[#172B3A] tabular-nums">
              {points.toLocaleString('th-TH')}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">เป้าหมายต่อวัน</p>
            <p className="mt-0.5 font-display text-xl font-bold text-[#172B3A] tabular-nums">
              {((profile.dailyGoalBottles * profile.bottleSizeMl) / 1000).toFixed(1)} ลิตร
            </p>
          </div>
        </div>
      </section>

      {/* Settings Form Card */}
      <section className="flex flex-col gap-6 rounded-3xl bg-white p-6 shadow-[0_12px_36px_rgba(14,116,144,0.08)] sm:p-8 lg:col-span-7">
        {/* Display Name */}
        <form onSubmit={handleSaveName} className="flex flex-col gap-2">
          <label
            htmlFor="player-name"
            className="font-display text-sm font-semibold text-[#172B3A]"
          >
            ชื่อโปรไฟล์
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              id="player-name"
              type="text"
              value={nameInput}
              maxLength={40}
              onChange={(e) => setNameInput(e.target.value)}
              className="min-h-[44px] flex-1 rounded-xl border border-slate-200 bg-slate-50/60 px-4 text-sm text-[#172B3A] outline-none transition-colors focus:border-[#0284C7] focus:bg-white"
            />
            <button
              type="submit"
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#0284C7] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#0369A1] cursor-pointer"
            >
              {savedNotice ? (
                <>
                  <Check className="h-4 w-4" />
                  <span>บันทึกแล้ว</span>
                </>
              ) : (
                <span>บันทึกชื่อ</span>
              )}
            </button>
          </div>
        </form>

        {/* Daily Goal & Bottle Size */}
        <div className="grid gap-5 border-t border-slate-100 pt-5 sm:grid-cols-2">
          <div>
            <p className="font-display text-sm font-semibold text-[#172B3A]">
              เป้าหมายต่อวัน (ขวด)
            </p>
            <div className="mt-2.5 grid grid-cols-4 gap-1.5 rounded-xl bg-slate-100 p-1">
              {GOAL_OPTIONS.map((goal) => (
                <button
                  key={goal}
                  type="button"
                  onClick={() => onUpdateProfile({ dailyGoalBottles: goal })}
                  className={`min-h-[40px] rounded-lg text-sm font-semibold tabular-nums transition-colors cursor-pointer ${
                    profile.dailyGoalBottles === goal
                      ? 'bg-white text-[#172B3A] shadow-sm'
                      : 'text-slate-600 hover:text-[#172B3A]'
                  }`}
                >
                  {goal}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="font-display text-sm font-semibold text-[#172B3A]">
              ขนาดขวดน้ำ (มล.)
            </p>
            <div className="mt-2.5 grid grid-cols-4 gap-1.5 rounded-xl bg-slate-100 p-1">
              {BOTTLE_SIZES.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => onUpdateProfile({ bottleSizeMl: size })}
                  className={`min-h-[40px] rounded-lg text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                    profile.bottleSizeMl === size
                      ? 'bg-white text-[#172B3A] shadow-sm'
                      : 'text-slate-600 hover:text-[#172B3A]'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Runner Character Picker */}
        <div className="border-t border-slate-100 pt-5">
          <p className="font-display text-sm font-semibold text-[#172B3A]">
            เลือกตัวละครเดินบนแผนที่
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {RUNNER_OPTIONS.map((opt) => {
              const active = profile.runnerStyle === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() =>
                    onUpdateProfile({ runnerStyle: opt.id as RunnerStyle })
                  }
                  className={`flex min-h-[44px] items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'border-[#0284C7] bg-sky-50 text-[#0C4A6E]'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                  }`}
                >
                  {opt.id === 'mascot' ? (
                    <img
                      src={ASSETS.mascotRunner}
                      alt={opt.label}
                      className="h-6 w-6 rounded-full object-cover"
                    />
                  ) : (
                    <span className="text-base">{opt.emoji}</span>
                  )}
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Sound & Reset Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5">
          <button
            type="button"
            onClick={() =>
              onUpdateProfile({ soundEnabled: !profile.soundEnabled })
            }
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 cursor-pointer"
          >
            {profile.soundEnabled ? (
              <>
                <Volume2 className="h-4 w-4 text-[#0284C7]" />
                <span>เสียงเอฟเฟกต์: เปิดอยู่</span>
              </>
            ) : (
              <>
                <VolumeX className="h-4 w-4 text-slate-400" />
                <span>เสียงเอฟเฟกต์: ปิดอยู่</span>
              </>
            )}
          </button>

          {confirmReset ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetAll();
                  setConfirmReset(false);
                }}
                className="min-h-[44px] rounded-xl bg-rose-600 px-4 text-xs font-semibold text-white hover:bg-rose-700 cursor-pointer"
              >
                ยืนยันเริ่มใหม่ทั้งหมด
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[44px] rounded-xl bg-slate-100 px-3 text-xs font-medium text-slate-600 hover:bg-slate-200 cursor-pointer"
              >
                ยกเลิก
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-50 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              <span>รีเซ็ตความคืบหน้า</span>
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
