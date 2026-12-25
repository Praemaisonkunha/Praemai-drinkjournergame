export type ActiveTab = 'map' | 'rewards' | 'history' | 'profile';

export type TimeSlot = 'morning' | 'noon' | 'afternoon' | 'evening';

export type ZoneId = 'starter' | 'z2' | 'z3' | 'z4' | 'z5';

export type RunnerStyle = 'mascot' | 'runner' | 'drop' | 'bunny' | 'cat';

export interface DrinkLog {
  id: string;
  stepAfter: number;
  amountMl: number;
  timeSlot: TimeSlot;
  timestamp: string;
  pointsEarned: number;
  note?: string;
}

export interface RewardPrize {
  id: string;
  milestoneStep: number;
  title: string;
  subtitle: string;
  bonusPoints: number;
  badgeIcon: 'gift' | 'star' | 'crown' | 'sparkles' | 'trophy';
  code?: string;
  claimedAt?: string;
}

export interface PlayerProfile {
  name: string;
  dailyGoalBottles: number;
  bottleSizeMl: number;
  runnerStyle: RunnerStyle;
  soundEnabled: boolean;
}

export interface GameState {
  currentStep: number;
  points: number;
  hearts: number;
  maxHearts: number;
  season: number;
  streakDays: number;
  logs: DrinkLog[];
  claimedMilestones: number[];
  wonRewards: RewardPrize[];
  profile: PlayerProfile;
  lastPlayedDate: string;
}
