import type { RewardPrize, RunnerStyle, TimeSlot, ZoneId } from '../types';

export const ASSETS = {
  meadowBg: '/src/assets/images/journey_meadow_bg_1798195053662.jpg',
  mascotRunner: '/src/assets/images/mascot_runner_1798195053628.jpg',
  trophyChest: '/src/assets/images/reward_trophy_chest_1798195054061.jpg',
  avatarProfile: '/src/assets/images/avatar_profile_1798195053956.jpg',
} as const;

export const MAX_STEP = 100;

export interface TimeSlotOption {
  id: TimeSlot;
  label: string;
  shortLabel: string;
  windowText: string;
  buttonLabel: string;
  tip: string;
}

export const TIME_SLOTS: TimeSlotOption[] = [
  {
    id: 'morning',
    label: 'ตอนเช้า',
    shortLabel: 'เช้า',
    windowText: '06:00 – 10:59',
    buttonLabel: 'ดื่ม 1 ขวดตอนเช้า (+1 ก้าว)',
    tip: 'ดื่มน้ำหลังตื่นนอนช่วยปลุกสมองและระบบเผาผลาญให้สดชื่น',
  },
  {
    id: 'noon',
    label: 'กลางวัน',
    shortLabel: 'กลางวัน',
    windowText: '11:00 – 13:59',
    buttonLabel: 'ดื่ม 1 ขวดกลางวัน (+1 ก้าว)',
    tip: 'จิบน้ำก่อนมื้อกลางวันช่วยให้ร่างกายดูดซึมสารอาหารได้ดีขึ้น',
  },
  {
    id: 'afternoon',
    label: 'ตอนบ่าย',
    shortLabel: 'บ่าย',
    windowText: '14:00 – 17:59',
    buttonLabel: 'ดื่ม 1 ขวดตอนบ่าย (+1 ก้าว)',
    tip: 'เติมความชุ่มชื้นช่วงบ่ายช่วยลดอาการง่วงและปวดหัวจากการทำงาน',
  },
  {
    id: 'evening',
    label: 'ตอนเย็น',
    shortLabel: 'เย็น',
    windowText: '18:00 – 22:00',
    buttonLabel: 'ดื่ม 1 ขวดตอนเย็น (+1 ก้าว)',
    tip: 'ค่อยๆ จิบน้ำช่วงเย็นเพื่อให้ร่างกายสมดุลก่อนพักผ่อน',
  },
];

export const RUNNER_OPTIONS: {
  id: RunnerStyle;
  label: string;
  emoji?: string;
}[] = [
  { id: 'mascot', label: 'น้องหยดน้ำ' },
  { id: 'runner', label: 'นักวิ่ง', emoji: '🏃' },
  { id: 'drop', label: 'หยดน้ำใส', emoji: '💧' },
  { id: 'bunny', label: 'กระต่าย', emoji: '🐰' },
  { id: 'cat', label: 'แมวเหมียว', emoji: '🐱' },
];

export interface MilestoneMeta {
  step: number;
  title: string;
  shortTitle: string;
  rewardSummary: string;
  isGrandPrize?: boolean;
}

export const MILESTONES: MilestoneMeta[] = [
  {
    step: 10,
    title: 'ด่านที่ 10 — สิทธิ์ลุ้นรางวัลแรก',
    shortTitle: 'ลุ้นรางวัล',
    rewardSummary: 'เปิดกล่องสุ่มรับแต้มโบนัสและตราสัญลักษณ์ผู้เริ่มต้น',
  },
  {
    step: 25,
    title: 'ด่านที่ 25 — ผู้รักษาวินัย',
    shortTitle: 'กล่องเงิน',
    rewardSummary: 'รับโบนัสพิเศษและคูปองสุ่มรางวัลระดับกลาง',
  },
  {
    step: 50,
    title: 'ด่านที่ 50 — ครึ่งทางความสดชื่น',
    shortTitle: 'กล่องทอง',
    rewardSummary: 'เปิดกล่องสุ่มรางวัลใหญ่ระดับครึ่งทาง (+100 แต้ม)',
  },
  {
    step: 75,
    title: 'ด่านที่ 75 — โค้งสุดท้ายสู่ชัยชนะ',
    shortTitle: 'กล่องเพชร',
    rewardSummary: 'ปลดล็อกมงกุฎนักดื่มน้ำและโบนัสแต้มทวีคูณ',
  },
  {
    step: 100,
    title: 'ด่านที่ 100 — รางวัลใหญ่สูงสุด',
    shortTitle: 'รางวัลใหญ่',
    rewardSummary: 'รับถ้วยรางวัลใหญ่ Daily Drink Champion ทันที',
    isGrandPrize: true,
  },
];

export const LUCKY_DRAW_POOL: Record<number, Omit<RewardPrize, 'id' | 'claimedAt'>[]> = {
  10: [
    {
      milestoneStep: 10,
      title: 'โบนัสแต้มสดชื่น +50 แต้ม',
      subtitle: 'รางวัลผู้เริ่มต้นครบ 10 ก้าวแรก',
      bonusPoints: 50,
      badgeIcon: 'gift',
      code: 'DROP10-A50',
    },
    {
      milestoneStep: 10,
      title: 'เหรียญหยดน้ำนำโชค +80 แต้ม',
      subtitle: 'สุ่มได้รางวัลพิเศษสำหรับด่านที่ 10',
      bonusPoints: 80,
      badgeIcon: 'sparkles',
      code: 'FRESH10-L80',
    },
    {
      milestoneStep: 10,
      title: 'บัตรพักใจ & แต้มโบนัส +60 แต้ม',
      subtitle: 'ก้าวแรกสำเร็จแล้ว เดินหน้าสู่ด่านถัดไป!',
      bonusPoints: 60,
      badgeIcon: 'star',
      code: 'STEP10-C60',
    },
  ],
  25: [
    {
      milestoneStep: 25,
      title: 'กล่องสุ่มสายลมเย็น +100 แต้ม',
      subtitle: 'ดื่มน้ำสม่ำเสมอครบ 25 ก้าว',
      bonusPoints: 100,
      badgeIcon: 'star',
      code: 'BREEZE25',
    },
    {
      milestoneStep: 25,
      title: 'เหรียญพลังงานบริสุทธิ์ +120 แต้ม',
      subtitle: 'โบนัสพิเศษจากความมีวินัย',
      bonusPoints: 120,
      badgeIcon: 'sparkles',
      code: 'PURE25',
    },
  ],
  50: [
    {
      milestoneStep: 50,
      title: 'กล่องทองครึ่งทาง +150 แต้ม',
      subtitle: 'ฉลองครึ่งทางสู่ 100 ก้าว!',
      bonusPoints: 150,
      badgeIcon: 'crown',
      code: 'HALFWAY50',
    },
    {
      milestoneStep: 50,
      title: 'ตราผู้พิทักษ์ความสดชื่น +180 แต้ม',
      subtitle: 'สุดยอดความตั้งใจที่ต่อเนื่อง',
      bonusPoints: 180,
      badgeIcon: 'sparkles',
      code: 'GUARD50',
    },
  ],
  75: [
    {
      milestoneStep: 75,
      title: 'มงกุฎนักดื่มน้ำ +220 แต้ม',
      subtitle: 'อีกเพียง 25 ก้าวก็จะถึงรางวัลใหญ่',
      bonusPoints: 220,
      badgeIcon: 'crown',
      code: 'CROWN75',
    },
  ],
  100: [
    {
      milestoneStep: 100,
      title: 'ถ้วยรางวัลใหญ่ Daily Drink Champion',
      subtitle: 'พิชิตครบ 100 ก้าวสำเร็จอย่างสมบูรณ์แบบ!',
      bonusPoints: 500,
      badgeIcon: 'trophy',
      code: 'CHAMPION-100',
    },
  ],
};

export interface ZoneDef {
  id: ZoneId;
  label: string;
  rangeLabel: string;
  startStep: number;
  endStep: number;
  steps: number[];
  caption: string;
}

export const ZONES: ZoneDef[] = [
  {
    id: 'starter',
    label: 'เส้นทางเริ่มต้น',
    rangeLabel: '0–10 & 100',
    startStep: 0,
    endStep: 10,
    steps: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 100],
    caption: 'สะสมก้าวแรกครบ 10 เพื่อลุ้นรางวัล และมุ่งสู่จุดหมาย 100',
  },
  {
    id: 'z2',
    label: 'ทุ่งหญ้าสายลม',
    rangeLabel: '11–25',
    startStep: 11,
    endStep: 25,
    steps: Array.from({ length: 15 }, (_, i) => 11 + i),
    caption: 'รักษาวินัยการจิบน้ำต่อเนื่องสู่กล่องรางวัลที่ 25',
  },
  {
    id: 'z3',
    label: 'ลำธารใสสะอาด',
    rangeLabel: '26–50',
    startStep: 26,
    endStep: 50,
    steps: [26, 28, 30, 32, 34, 36, 38, 40, 42, 44, 46, 48, 50],
    caption: 'ครึ่งทางแห่งสุขภาพดี รอคุณอยู่ที่ด่าน 50',
  },
  {
    id: 'z4',
    label: 'เนินเขาอรุณรุ่ง',
    rangeLabel: '51–75',
    startStep: 51,
    endStep: 75,
    steps: [51, 53, 55, 57, 59, 61, 63, 65, 67, 69, 71, 73, 75],
    caption: 'พลังความสดชื่นเต็มเปี่ยม มุ่งหน้าสู่มงกุฎที่ด่าน 75',
  },
  {
    id: 'z5',
    label: 'ยอดเขาแห่งชัยชนะ',
    rangeLabel: '76–100',
    startStep: 76,
    endStep: 100,
    steps: [76, 78, 80, 82, 84, 86, 88, 90, 92, 94, 96, 98, 100],
    caption: 'โค้งสุดท้ายสู่รางวัลใหญ่ Daily Drink Champion',
  },
];

export interface MapNodePoint {
  step: number;
  /** Percentage X (0 - 100) inside map container */
  x: number;
  /** Percentage Y (0 - 100) inside map container */
  y: number;
}

/**
 * Generates clean S-curve coordinates in percentage space so the path
 * scales crisply across mobile and desktop viewports.
 */
export function getZoneNodePositions(zoneId: ZoneId): MapNodePoint[] {
  if (zoneId === 'starter') {
    // Closely mirrors the iconic S-curve from the user's original map
    return [
      { step: 0, x: 16, y: 84 },
      { step: 1, x: 34, y: 78 },
      { step: 2, x: 54, y: 81 },
      { step: 3, x: 74, y: 75 },
      { step: 4, x: 83, y: 61 },
      { step: 5, x: 64, y: 53 },
      { step: 6, x: 42, y: 49 },
      { step: 7, x: 22, y: 42 },
      { step: 8, x: 17, y: 27 },
      { step: 9, x: 36, y: 20 },
      { step: 10, x: 58, y: 17 },
      { step: 100, x: 81, y: 12 },
    ];
  }

  const zone = ZONES.find((z) => z.id === zoneId) ?? ZONES[0];
  const list = zone.steps;
  const total = list.length;

  return list.map((step, idx) => {
    const t = total === 1 ? 0 : idx / (total - 1);
    // Smooth bottom-to-top serpentine S-curve
    const y = 86 - t * 72;
    const wave = Math.sin(t * Math.PI * 2.6 - 0.5) * 31;
    const x = Math.min(84, Math.max(16, 50 + wave));
    return { step, x, y };
  });
}

export function getZoneForStep(step: number): ZoneId {
  if (step <= 10 || step === 100) return 'starter';
  if (step <= 25) return 'z2';
  if (step <= 50) return 'z3';
  if (step <= 75) return 'z4';
  return 'z5';
}

export function getMilestoneMeta(step: number): MilestoneMeta | undefined {
  return MILESTONES.find((m) => m.step === step);
}

export function getSuggestedTimeSlot(): TimeSlot {
  const hour = new Date().getHours();
  if (hour < 11) return 'morning';
  if (hour < 14) return 'noon';
  if (hour < 18) return 'afternoon';
  return 'evening';
}

export const HYDRATION_TIPS = [
  'จิบน้ำทีละนิดตลอดวัน ดีกว่าดื่มทีละมากๆ ในครั้งเดียว',
  'การพกขวดน้ำประจำตัวไว้ใกล้มือ ช่วยเพิ่มโอกาสการดื่มน้ำได้มากขึ้น',
  'ลองเติมชิ้นมะนาวหรือใบสะระแหน่เพื่อเพิ่มความสดชื่นแบบไม่เพิ่มน้ำตาล',
  'ปัสสาวะสีเหลืองอ่อนใส บ่งบอกว่าร่างกายได้รับน้ำอย่างเพียงพอแล้ว',
  'ดื่มน้ำ 1 แก้วก่อนออกกำลังกายประมาณ 30 นาที เพื่อช่วยป้องกันตะคริว',
];

export function formatThaiTime(iso: string): string {
  try {
    const date = new Date(iso);
    return date.toLocaleTimeString('th-TH', {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '--:--';
  }
}

export function formatThaiDate(iso: string): string {
  try {
    const date = new Date(iso);
    return date.toLocaleDateString('th-TH', {
      day: 'numeric',
      month: 'short',
    });
  } catch {
    return '';
  }
}
