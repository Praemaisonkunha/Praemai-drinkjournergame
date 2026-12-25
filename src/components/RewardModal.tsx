import { useState } from 'react';
import { Gift, Trophy, Sparkles, X, RotateCcw, ArrowRight } from 'lucide-react';
import { ASSETS } from '../data/gameData';
import type { RewardPrize } from '../types';

interface RewardModalProps {
  milestoneStep: number;
  isGrandPrize: boolean;
  revealedPrize: RewardPrize | null;
  onOpenBox: () => void;
  onClose: () => void;
  onPlayAgain: () => void;
  currentPoints: number;
  season: number;
}

const CONFETTI_ITEMS = Array.from({ length: 18 }, (_, i) => ({
  left: `${8 + ((i * 5.2) % 84)}%`,
  delay: `${(i % 6) * 120}ms`,
  color:
    i % 4 === 0
      ? '#0EA5E9'
      : i % 4 === 1
      ? '#F59E0B'
      : i % 4 === 2
      ? '#F43F5E'
      : '#10B981',
  size: i % 2 === 0 ? 9 : 7,
}));

export function RewardModal({
  milestoneStep,
  isGrandPrize,
  revealedPrize,
  onOpenBox,
  onClose,
  onPlayAgain,
  currentPoints,
  season,
}: RewardModalProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="reward-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
    >
      <div className="animate-pop-in relative w-full max-w-md overflow-hidden rounded-3xl bg-white p-6 text-center shadow-2xl sm:p-8">
        {/* Confetti burst when prize revealed */}
        {revealedPrize && (
          <div className="pointer-events-none absolute inset-x-0 top-0 h-64 overflow-hidden">
            {CONFETTI_ITEMS.map((c, idx) => (
              <span
                key={idx}
                style={{
                  left: c.left,
                  animationDelay: c.delay,
                  backgroundColor: c.color,
                  width: `${c.size}px`,
                  height: `${c.size}px`,
                }}
                className="animate-confetti absolute top-0 rounded-sm opacity-90"
              />
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          aria-label="ปิดหน้าต่างรางวัล"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Illustration */}
        <div className="mx-auto flex h-36 w-36 items-center justify-center overflow-hidden rounded-3xl bg-amber-50/60">
          {!imgFailed ? (
            <img
              src={ASSETS.trophyChest}
              alt="กล่องของขวัญและถ้วยรางวัล"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-contain"
            />
          ) : isGrandPrize ? (
            <Trophy className="h-16 w-16 text-amber-500" />
          ) : (
            <Gift className="h-16 w-16 text-rose-500" />
          )}
        </div>

        <p className="mt-4 text-xs font-medium text-amber-700 tabular-nums">
          {isGrandPrize
            ? `Season ${season} · ครบ 100 ก้าวสำเร็จ`
            : `ด่านที่ ${milestoneStep} · ปลดล็อกรางวัลแล้ว`}
        </p>

        <h2
          id="reward-modal-title"
          className="mt-1 font-display text-2xl font-bold text-[#172B3A]"
          style={{ textWrap: 'balance' }}
        >
          {isGrandPrize
            ? 'ยินดีด้วย! คุณได้รับรางวัลใหญ่'
            : revealedPrize
            ? revealedPrize.title
            : `ครบ ${milestoneStep} ก้าว รับสิทธิ์ลุ้นรางวัล!`}
        </h2>

        <p className="mt-2 text-sm text-slate-600">
          {revealedPrize
            ? revealedPrize.subtitle
            : 'กดปุ่มด้านล่างเพื่อเปิดกล่องสุ่มและรับแต้มโบนัสสะสมทันที'}
        </p>

        {revealedPrize && (
          <div className="mt-5 rounded-2xl bg-sky-50/80 px-4 py-3 text-center">
            <p className="text-xs text-slate-600">รหัสของรางวัลจำลองในเกม</p>
            <p className="mt-1 font-mono text-base font-bold tracking-wider text-[#0284C7]">
              {revealedPrize.code ?? `GIFT-${milestoneStep}`}
            </p>
            <p className="mt-1 text-xs font-medium text-emerald-700 tabular-nums">
              รับเพิ่ม +{revealedPrize.bonusPoints} แต้ม · รวม {currentPoints.toLocaleString('th-TH')} แต้ม
            </p>
          </div>
        )}

        <div className="mt-6 flex flex-col gap-2.5">
          {!revealedPrize ? (
            <button
              type="button"
              onClick={onOpenBox}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[#F59E0B] px-6 py-3 font-display text-base font-semibold text-white shadow-[0_8px_20px_rgba(245,158,11,0.32)] transition-transform hover:bg-amber-600 active:scale-[0.98] cursor-pointer"
            >
              <Sparkles className="h-5 w-5" />
              <span>{isGrandPrize ? 'รับถ้วยรางวัลใหญ่ทันที' : 'เปิดกล่องสุ่มรางวัล'}</span>
            </button>
          ) : isGrandPrize ? (
            <>
              <button
                type="button"
                onClick={onPlayAgain}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[#0284C7] px-6 py-3 font-display text-base font-semibold text-white shadow-sm transition-colors hover:bg-[#0369A1] cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                <span>เริ่มการเดินทางรอบใหม่</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] w-full rounded-2xl px-6 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 cursor-pointer"
              >
                กลับไปดูแผนที่
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[#0284C7] px-6 py-3 font-display text-base font-semibold text-white shadow-sm transition-colors hover:bg-[#0369A1] cursor-pointer"
            >
              <span>เดินทางต่อสู่เป้าหมายถัดไป</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
