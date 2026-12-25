import type { GameState } from '../types';

const STORAGE_KEY = 'daily_drink_journey_state_v1';

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const DEFAULT_GAME_STATE: GameState = {
  currentStep: 0,
  points: 0,
  hearts: 5,
  maxHearts: 5,
  season: 1,
  streakDays: 1,
  logs: [],
  claimedMilestones: [],
  wonRewards: [],
  profile: {
    name: 'นักดื่มน้ำสายเฮลท์ตี้',
    dailyGoalBottles: 6,
    bottleSizeMl: 500,
    runnerStyle: 'mascot',
    soundEnabled: true,
  },
  lastPlayedDate: getTodayKey(),
};

export function loadGameState(): GameState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_GAME_STATE;
    const parsed = JSON.parse(raw) as Partial<GameState>;
    return {
      ...DEFAULT_GAME_STATE,
      ...parsed,
      profile: {
        ...DEFAULT_GAME_STATE.profile,
        ...(parsed.profile ?? {}),
      },
      logs: Array.isArray(parsed.logs) ? parsed.logs : [],
      claimedMilestones: Array.isArray(parsed.claimedMilestones)
        ? parsed.claimedMilestones
        : [],
      wonRewards: Array.isArray(parsed.wonRewards) ? parsed.wonRewards : [],
    };
  } catch {
    return DEFAULT_GAME_STATE;
  }
}

export function saveGameState(state: GameState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}
