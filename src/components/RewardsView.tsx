import { useState } from 'react';
import { Gift, Trophy, Lock, CheckCircle2, Sparkles, Crown, Star } from 'lucide-react';
import { ASSETS, formatThaiDate, MILESTONES } from '../data/gameData';
import type { RewardPrize } from '../types';

interface RewardsViewProps {
  currentStep: number;
  points: number;
  claimedMilestones: number[];
  wonRewards: RewardPrize[];
  onClaimMilestone: (step: number) => void;
}

function renderPrizeIcon(icon: RewardPrize['badgeIcon']) {
  switch (icon) {
    case 'trophy':
      return <Trophy className="h-5 w-5 text-violet-700" />;
    case 'crown':
      return <Crown className="h-5 w-5 text-amber-700" />;
    case 'star':
      return <Star className="h-5 w-5 text-sky-700" />;
    case 'sparkles':
      return <Sparkles className="h-5 w-5 text-emerald-700" />;
    default:
      return <Gift className="h-5 w-5 text-rose-600" />;
  }
}

export function RewardsView({
  currentStep,
  points,
  claimedMilestones,
  wonRewards,
  onClaimMilestone,
}: RewardsViewProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="flex flex-col gap-6">
      {/* Top Reward Showcase Banner */}
      <section className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-white p-6 shadow-[0_12px_36px_rgba(14,116,144,0.08)] sm:flex-row sm:items-center sm:p-8">
        <div className="max-w-xl">
          <p className="text-xs font-medium text-[#0284C7]">คลังรางวัลและความสำเร็จ</p>
          <h1
            className="mt-1 font-display text-2xl font-bold text-[#172B3A] sm:text-3xl"
            style={{ textWrap: 'balance' }}
          >
            สะสมก้าวเดินเพื่อปลดล็อกรางวัลใหญ่ 100 ก้าว
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            ทุกครั้งที่เดินถึงด่านรางวัล (10, 25, 50, 75 และ 100) จะได้รับสิทธิ์เปิดกล่องสุ่มแต้มโบนัสและตราสัญลักษณ์สะสม
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-slate-600">
            <span>
              แต้มสะสมปัจจุบัน{' '}
              <strong className="font-display font-bold text-[#172B3A] tabular-nums">
                {points.toLocaleString('th-TH')}
              </strong>
            </span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span>
              รับรางวัลแล้ว{' '}
              <strong className="font-display font-bold text-[#172B3A] tabular-nums">
                {wonRewards.length} / {MILESTONES.length}
              </strong>{' '}
              ด่าน
            </span>
          </div>
        </div>

        <div className="flex h-32 w-32 shrink-0 items-center justify-center overflow-hidden rounded-3xl bg-amber-50/70">
          {!imgFailed ? (
            <img
              src={ASSETS.trophyChest}
              alt="ถ้วยรางวัลและกล่องของขวัญ"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-contain"
            />
          ) : (
            <Trophy className="h-14 w-14 text-amber-500" />
          )}
        </div>
      </section>

      {/* Milestone Track Grid */}
      <section className="rounded-3xl bg-white p-6 shadow-[0_12px_36px_rgba(14,116,144,0.06)]">
        <h2 className="font-display text-lg font-semibold text-[#172B3A]">
          ด่านรางวัลทั้งหมด
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {MILESTONES.map((m) => {
            const reached = currentStep >= m.step;
            const claimed = claimedMilestones.includes(m.step);
            const canClaim = reached && !claimed;

            return (
              <div
                key={m.step}
                className={`flex flex-col justify-between rounded-2xl border p-5 transition-colors ${
                  canClaim
                    ? 'border-amber-300 bg-amber-50/50'
                    : claimed
                    ? 'border-emerald-200 bg-emerald-50/40'
                    : 'border-slate-100 bg-slate-50/50'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-sm font-bold text-[#172B3A] tabular-nums">
                      ครบ {m.step} ก้าว
                    </span>
                    {claimed ? (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                        <CheckCircle2 className="h-4 w-4" />
                        รับแล้ว
                      </span>
                    ) : reached ? (
                      <span className="text-xs font-semibold text-amber-700">
                        พร้อมเปิดรางวัล
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                        <Lock className="h-3.5 w-3.5" />
                        ล็อกอยู่
                      </span>
                    )}
                  </div>

                  <h3 className="mt-2 font-display text-base font-semibold text-[#172B3A]">
                    {m.shortTitle}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600">{m.rewardSummary}</p>
                </div>

                <div className="mt-4 pt-2">
                  {canClaim ? (
                    <button
                      type="button"
                      onClick={() => onClaimMilestone(m.step)}
                      className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#F59E0B] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-amber-600 cursor-pointer"
                    >
                      <Gift className="h-4 w-4" />
                      <span>เปิดกล่องรางวัล</span>
                    </button>
                  ) : claimed ? (
                    <p className="text-xs font-medium text-emerald-700">
                      ปลดล็อกและรับโบนัสเรียบร้อยแล้ว
                    </p>
                  ) : (
                    <p className="text-xs text-slate-500 tabular-nums">
                      เหลืออีก {m.step - currentStep} ก้าว
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Claimed Prizes History */}
      <section className="rounded-3xl bg-white p-6 shadow-[0_12px_36px_rgba(14,116,144,0.06)]">
        <h2 className="font-display text-lg font-semibold text-[#172B3A]">
          ของรางวัลที่ได้รับแล้ว
        </h2>

        {wonRewards.length === 0 ? (
          <div className="mt-4 rounded-2xl bg-slate-50 p-8 text-center">
            <p className="text-sm font-medium text-slate-700">ยังไม่มีของรางวัลที่เปิดรับ</p>
            <p className="mt-1 text-xs text-slate-500">
              ดื่มน้ำสะสมครบ 10 ก้าวแรกเพื่อเปิดกล่องสุ่มรางวัลใบแรกของคุณ
            </p>
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-slate-100">
            {wonRewards.map((prize) => (
              <li
                key={prize.id}
                className="flex flex-wrap items-center justify-between gap-4 py-3.5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100">
                    {renderPrizeIcon(prize.badgeIcon)}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-display text-sm font-semibold text-[#172B3A]">
                      {prize.title}
                    </p>
                    <p className="text-xs text-slate-500 tabular-nums">
                      ด่านที่ {prize.milestoneStep}
                      {prize.claimedAt ? ` · ${formatThaiDate(prize.claimedAt)}` : ''}
                      {prize.code ? ` · รหัส ${prize.code}` : ''}
                    </p>
                  </div>
                </div>
                <span className="font-display text-sm font-bold text-emerald-700 tabular-nums">
                  +{prize.bonusPoints} แต้ม
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
