/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import { Map, Gift, Clock, User } from 'lucide-react';
import { JourneyMap } from './components/JourneyMap';
import { ControlPanel } from './components/ControlPanel';
import { RewardModal } from './components/RewardModal';
import { RewardsView } from './components/RewardsView';
import { HistoryView } from './components/HistoryView';
import { ProfileView } from './components/ProfileView';
import {
  getSuggestedTimeSlot,
  getZoneForStep,
  LUCKY_DRAW_POOL,
  MAX_STEP,
  MILESTONES,
  TIME_SLOTS,
} from './data/gameData';
import {
  DEFAULT_GAME_STATE,
  getTodayKey,
  loadGameState,
  saveGameState,
} from './utils/storage';
import {
  playGrandVictory,
  playMilestoneFanfare,
  playSoftClick,
  playWaterChime,
} from './utils/sound';
import type {
  ActiveTab,
  DrinkLog,
  GameState,
  PlayerProfile,
  RewardPrize,
  TimeSlot,
  ZoneId,
} from './types';

interface ActiveRewardModal {
  milestoneStep: number;
  isGrandPrize: boolean;
  revealedPrize: RewardPrize | null;
}

const NAV_ITEMS: { id: ActiveTab; label: string; icon: typeof Map }[] = [
  { id: 'map', label: 'แผนที่', icon: Map },
  { id: 'rewards', label: 'รางวัล', icon: Gift },
  { id: 'history', label: 'ประวัติ', icon: Clock },
  { id: 'profile', label: 'โปรไฟล์', icon: User },
];

export default function App() {
  const [state, setState] = useState<GameState>(() => loadGameState());
  const [activeTab, setActiveTab] = useState<ActiveTab>('map');
  const [activeZone, setActiveZone] = useState<ZoneId>(() =>
    getZoneForStep(loadGameState().currentStep),
  );
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot>(() =>
    getSuggestedTimeSlot(),
  );
  const [splashKey, setSplashKey] = useState(0);
  const [lastPointsDelta, setLastPointsDelta] = useState<number | null>(null);
  const [rewardModal, setRewardModal] = useState<ActiveRewardModal | null>(null);
  const [statusMessage, setStatusMessage] = useState(
    'สะสมก้าวเดินจากการดื่มน้ำ!',
  );

  // Persist game state on every change
  useEffect(() => {
    saveGameState(state);
  }, [state]);

  // Update contextual message when step changes on fresh load
  useEffect(() => {
    if (state.currentStep === 0) {
      setStatusMessage('สะสมก้าวเดินจากการดื่มน้ำ!');
    } else if (state.currentStep === 10) {
      setStatusMessage('ยินดีด้วย! ครบ 10 ก้าว รับสิทธิ์ลุ้นรางวัล!');
    } else if (state.currentStep >= MAX_STEP) {
      setStatusMessage('สุดยอดมาก! ครบ 100 ก้าว รับรางวัลใหญ่ทันที!');
    } else {
      setStatusMessage(`ความคืบหน้า: เดินไปแล้ว ${state.currentStep} ก้าว`);
    }
    // Only sync once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const todayLogs = useMemo(() => {
    const today = getTodayKey();
    return state.logs.filter((log) => log.timestamp.startsWith(today));
  }, [state.logs]);

  const unclaimedCount = useMemo(() => {
    return MILESTONES.filter(
      (m) =>
        state.currentStep >= m.step && !state.claimedMilestones.includes(m.step),
    ).length;
  }, [state.currentStep, state.claimedMilestones]);

  const triggerRewardModalIfMilestone = (nextStep: number, alreadyClaimed: number[]) => {
    const hit = MILESTONES.find(
      (m) => nextStep >= m.step && !alreadyClaimed.includes(m.step),
    );
    if (!hit) return;

    if (hit.isGrandPrize) {
      playGrandVictory(state.profile.soundEnabled);
    } else {
      playMilestoneFanfare(state.profile.soundEnabled);
    }

    setRewardModal({
      milestoneStep: hit.step,
      isGrandPrize: Boolean(hit.isGrandPrize),
      revealedPrize: null,
    });
  };

  const handleDrink = () => {
    if (state.currentStep >= MAX_STEP) {
      setActiveTab('map');
      setRewardModal({
        milestoneStep: 100,
        isGrandPrize: true,
        revealedPrize:
          state.wonRewards.find((r) => r.milestoneStep === 100) ?? null,
      });
      return;
    }

    const slotMeta = TIME_SLOTS.find((s) => s.id === selectedSlot) ?? TIME_SLOTS[0];
    const nextStep = Math.min(MAX_STEP, state.currentStep + 1);
    const pointsEarned = 10;
    const newLog: DrinkLog = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      stepAfter: nextStep,
      amountMl: state.profile.bottleSizeMl,
      timeSlot: selectedSlot,
      timestamp: new Date().toISOString(),
      pointsEarned,
      note: `ดื่ม 1 ขวด${slotMeta.label} (+1 ก้าว)`,
    };

    const nextZone = getZoneForStep(nextStep);
    setActiveZone(nextZone);
    setLastPointsDelta(pointsEarned);
    setSplashKey((k) => k + 1);
    playWaterChime(state.profile.soundEnabled);

    setState((prev) => ({
      ...prev,
      currentStep: nextStep,
      points: prev.points + pointsEarned,
      hearts: prev.maxHearts,
      lastPlayedDate: getTodayKey(),
      logs: [newLog, ...prev.logs].slice(0, 120),
    }));

    if (nextStep === 10) {
      setStatusMessage('ยินดีด้วย! ครบ 10 ก้าว รับสิทธิ์ลุ้นรางวัล!');
    } else if (nextStep >= MAX_STEP) {
      setStatusMessage('สุดยอดมาก! ครบ 100 ก้าว รับรางวัลใหญ่ทันที!');
    } else {
      setStatusMessage(`ความคืบหน้า: เดินไปแล้ว ${nextStep} ก้าว`);
    }

    if (activeTab !== 'map') {
      setActiveTab('map');
    }

    triggerRewardModalIfMilestone(nextStep, state.claimedMilestones);
  };

  const handleUndo = () => {
    if (state.currentStep <= 0) return;
    playSoftClick(state.profile.soundEnabled);
    setState((prev) => {
      const nextStep = Math.max(0, prev.currentStep - 1);
      const [latest, ...rest] = prev.logs;
      const shouldPopLog = latest && latest.stepAfter === prev.currentStep;
      const pointsToSubtract = shouldPopLog ? latest.pointsEarned : 10;
      return {
        ...prev,
        currentStep: nextStep,
        points: Math.max(0, prev.points - pointsToSubtract),
        logs: shouldPopLog ? rest : prev.logs,
      };
    });
    const previewStep = Math.max(0, state.currentStep - 1);
    setActiveZone(getZoneForStep(previewStep));
    setStatusMessage(
      previewStep === 0
        ? 'สะสมก้าวเดินจากการดื่มน้ำ!'
        : `ความคืบหน้า: เดินไปแล้ว ${previewStep} ก้าว`,
    );
  };

  const handleJumpToStep = (targetStep: number) => {
    const clamped = Math.min(MAX_STEP, Math.max(state.currentStep, targetStep));
    if (clamped === state.currentStep) return;

    const deltaSteps = clamped - state.currentStep;
    const bonusPts = deltaSteps * 10;
    const newLog: DrinkLog = {
      id: `demo-${Date.now()}`,
      stepAfter: clamped,
      amountMl: state.profile.bottleSizeMl,
      timeSlot: selectedSlot,
      timestamp: new Date().toISOString(),
      pointsEarned: bonusPts,
      note: `ทดลองเดินทางถึงด่านที่ ${clamped}`,
    };

    setActiveZone(getZoneForStep(clamped));
    setLastPointsDelta(bonusPts);
    setSplashKey((k) => k + 1);
    setState((prev) => ({
      ...prev,
      currentStep: clamped,
      points: prev.points + bonusPts,
      logs: [newLog, ...prev.logs].slice(0, 120),
    }));

    if (clamped === 10) {
      setStatusMessage('ยินดีด้วย! ครบ 10 ก้าว รับสิทธิ์ลุ้นรางวัล!');
    } else if (clamped >= MAX_STEP) {
      setStatusMessage('สุดยอดมาก! ครบ 100 ก้าว รับรางวัลใหญ่ทันที!');
    } else {
      setStatusMessage(`ความคืบหน้า: เดินไปแล้ว ${clamped} ก้าว`);
    }

    triggerRewardModalIfMilestone(clamped, state.claimedMilestones);
  };

  const handleOpenRewardBox = () => {
    if (!rewardModal) return;
    const pool = LUCKY_DRAW_POOL[rewardModal.milestoneStep] ?? LUCKY_DRAW_POOL[10];
    const picked = pool[Math.floor(Math.random() * pool.length)];
    const prize: RewardPrize = {
      ...picked,
      id: `prize-${rewardModal.milestoneStep}-${Date.now()}`,
      claimedAt: new Date().toISOString(),
    };

    if (rewardModal.isGrandPrize) {
      playGrandVictory(state.profile.soundEnabled);
    } else {
      playMilestoneFanfare(state.profile.soundEnabled);
    }

    setState((prev) => {
      if (prev.claimedMilestones.includes(rewardModal.milestoneStep)) {
        return prev;
      }
      return {
        ...prev,
        points: prev.points + prize.bonusPoints,
        claimedMilestones: [...prev.claimedMilestones, rewardModal.milestoneStep],
        wonRewards: [prize, ...prev.wonRewards],
      };
    });

    setRewardModal((prev) =>
      prev ? { ...prev, revealedPrize: prize } : null,
    );
  };

  const handleClaimFromRewardsTab = (step: number) => {
    const meta = MILESTONES.find((m) => m.step === step);
    if (!meta) return;
    playSoftClick(state.profile.soundEnabled);
    setRewardModal({
      milestoneStep: step,
      isGrandPrize: Boolean(meta.isGrandPrize),
      revealedPrize: null,
    });
  };

  const handlePlayNextSeason = () => {
    playMilestoneFanfare(state.profile.soundEnabled);
    setRewardModal(null);
    setActiveZone('starter');
    setStatusMessage('เริ่มรอบใหม่แล้ว! สะสมก้าวเดินจากการดื่มน้ำ');
    setState((prev) => ({
      ...prev,
      currentStep: 0,
      season: prev.season + 1,
      streakDays: prev.streakDays + 1,
      claimedMilestones: [],
      hearts: prev.maxHearts,
    }));
  };

  const handleDeleteLog = (id: string) => {
    playSoftClick(state.profile.soundEnabled);
    setState((prev) => ({
      ...prev,
      logs: prev.logs.filter((l) => l.id !== id),
    }));
  };

  const handleClearLogs = () => {
    playSoftClick(state.profile.soundEnabled);
    setState((prev) => ({ ...prev, logs: [] }));
  };

  const handleUpdateProfile = (next: Partial<PlayerProfile>) => {
    playSoftClick(state.profile.soundEnabled);
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        ...next,
      },
    }));
  };

  const handleResetAll = () => {
    playSoftClick(state.profile.soundEnabled);
    setRewardModal(null);
    setActiveZone('starter');
    setStatusMessage('สะสมก้าวเดินจากการดื่มน้ำ!');
    setState(DEFAULT_GAME_STATE);
  };

  return (
    <div className="min-h-screen bg-[#F3F8F6] text-[#172B3A]">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-8 px-4 sm:h-16 sm:px-6">
          {/* Zone 1: Single-line wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('map')}
            className="whitespace-nowrap shrink-0 font-display text-lg font-bold tracking-tight text-[#172B3A] cursor-pointer"
          >
            Daily Drink Journey
          </button>

          {/* Zone 2: Clean single-line text nav links (desktop) */}
          <nav
            aria-label="เมนูหลัก"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`relative whitespace-nowrap shrink-0 py-1 transition-colors cursor-pointer ${
                    active
                      ? 'text-[#0284C7] font-semibold'
                      : 'text-slate-600 hover:text-[#172B3A]'
                  }`}
                >
                  <span>
                    {item.label}
                    {item.id === 'rewards' && unclaimedCount > 0
                      ? ` (${unclaimedCount})`
                      : ''}
                  </span>
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-[19px] h-0.5 rounded-full bg-[#0284C7]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action */}
          <div className="flex shrink-0 items-center">
            <button
              type="button"
              onClick={handleDrink}
              className="whitespace-nowrap shrink-0 rounded-xl bg-[#0284C7] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#0369A1] cursor-pointer sm:text-sm"
            >
              ดื่ม 1 ขวด
            </button>
          </div>
        </div>
      </header>

      {/* Main Responsive Workspace */}
      <main className="mx-auto max-w-6xl px-4 pb-24 pt-6 sm:px-6 md:pb-10 lg:pt-8">
        {activeTab === 'map' && (
          <div className="grid items-start gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7 xl:col-span-8">
              <JourneyMap
                currentStep={state.currentStep}
                activeZone={activeZone}
                onZoneChange={setActiveZone}
                runnerStyle={state.profile.runnerStyle}
                splashKey={splashKey}
                soundEnabled={state.profile.soundEnabled}
                onToggleSound={() =>
                  handleUpdateProfile({ soundEnabled: !state.profile.soundEnabled })
                }
                lastPointsDelta={lastPointsDelta}
              />
            </div>

            <div className="lg:col-span-5 xl:col-span-4">
              <ControlPanel
                currentStep={state.currentStep}
                points={state.points}
                hearts={state.hearts}
                maxHearts={state.maxHearts}
                streakDays={state.streakDays}
                todayBottles={todayLogs.length}
                dailyGoalBottles={state.profile.dailyGoalBottles}
                bottleSizeMl={state.profile.bottleSizeMl}
                selectedSlot={selectedSlot}
                onSelectSlot={(slot) => {
                  playSoftClick(state.profile.soundEnabled);
                  setSelectedSlot(slot);
                }}
                onDrink={handleDrink}
                onUndo={handleUndo}
                canUndo={state.currentStep > 0}
                onJumpToStep={handleJumpToStep}
                onOpenRewards={() => setActiveTab('rewards')}
                onPlayAgain={handlePlayNextSeason}
                statusMessage={statusMessage}
              />
            </div>
          </div>
        )}

        {activeTab === 'rewards' && (
          <RewardsView
            currentStep={state.currentStep}
            points={state.points}
            claimedMilestones={state.claimedMilestones}
            wonRewards={state.wonRewards}
            onClaimMilestone={handleClaimFromRewardsTab}
          />
        )}

        {activeTab === 'history' && (
          <HistoryView
            logs={state.logs}
            bottleSizeMl={state.profile.bottleSizeMl}
            dailyGoalBottles={state.profile.dailyGoalBottles}
            onDeleteLog={handleDeleteLog}
            onClearLogs={handleClearLogs}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileView
            profile={state.profile}
            season={state.season}
            currentStep={state.currentStep}
            points={state.points}
            onUpdateProfile={handleUpdateProfile}
            onResetAll={handleResetAll}
          />
        )}
      </main>

      {/* Mobile Bottom Tab Navigation (Compact 60px height) */}
      <nav
        aria-label="เมนูลัดมือถือ"
        className="fixed bottom-0 left-0 right-0 z-30 grid h-14 grid-cols-4 border-t border-slate-200 bg-white/95 backdrop-blur-md md:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors cursor-pointer ${
                active ? 'text-[#0284C7]' : 'text-slate-500'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="whitespace-nowrap">{item.label}</span>
              {item.id === 'rewards' && unclaimedCount > 0 && (
                <span className="sr-only">มี {unclaimedCount} รางวัลรอรับ</span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Celebratory Lucky Draw / Grand Prize Modal */}
      {rewardModal && (
        <RewardModal
          milestoneStep={rewardModal.milestoneStep}
          isGrandPrize={rewardModal.isGrandPrize}
          revealedPrize={rewardModal.revealedPrize}
          onOpenBox={handleOpenRewardBox}
          onClose={() => setRewardModal(null)}
          onPlayAgain={handlePlayNextSeason}
          currentPoints={state.points}
          season={state.season}
        />
      )}
    </div>
  );
}
