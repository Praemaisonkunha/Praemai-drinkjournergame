import { useMemo, useState } from 'react';
import { Droplets, Trash2 } from 'lucide-react';
import { formatThaiDate, formatThaiTime, TIME_SLOTS } from '../data/gameData';
import type { DrinkLog, TimeSlot } from '../types';

interface HistoryViewProps {
  logs: DrinkLog[];
  bottleSizeMl: number;
  dailyGoalBottles: number;
  onDeleteLog: (id: string) => void;
  onClearLogs: () => void;
}

type FilterValue = 'all' | TimeSlot;

export function HistoryView({
  logs,
  bottleSizeMl,
  dailyGoalBottles,
  onDeleteLog,
  onClearLogs,
}: HistoryViewProps) {
  const [filter, setFilter] = useState<FilterValue>('all');
  const [confirmClear, setConfirmClear] = useState(false);

  const filteredLogs = useMemo(() => {
    if (filter === 'all') return logs;
    return logs.filter((item) => item.timeSlot === filter);
  }, [logs, filter]);

  const totalMl = useMemo(
    () => logs.reduce((sum, item) => sum + item.amountMl, 0),
    [logs],
  );

  const slotBreakdown = useMemo(() => {
    return TIME_SLOTS.map((slot) => {
      const count = logs.filter((l) => l.timeSlot === slot.id).length;
      return { ...slot, count };
    });
  }, [logs]);

  const goalMl = bottleSizeMl * dailyGoalBottles;

  return (
    <div className="flex flex-col gap-6">
      {/* Summary Header Card */}
      <section className="rounded-3xl bg-white p-6 shadow-[0_12px_36px_rgba(14,116,144,0.08)] sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#0284C7]">บันทึกการดื่มน้ำ</p>
            <h1 className="mt-1 font-display text-2xl font-bold text-[#172B3A]">
              ประวัติการสะสมก้าวทั้งหมด
            </h1>
          </div>
          {logs.length > 0 && (
            <div className="flex items-center gap-2">
              {confirmClear ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      onClearLogs();
                      setConfirmClear(false);
                    }}
                    className="rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-700 cursor-pointer"
                  >
                    ยืนยันล้างประวัติ
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="rounded-xl bg-slate-100 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-200 cursor-pointer"
                  >
                    ยกเลิก
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-rose-600 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>ล้างประวัติบันทึก</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* 4-column Summary Metrics */}
        <div className="mt-6 grid grid-cols-2 gap-4 border-t border-slate-100 pt-5 sm:grid-cols-4">
          <div>
            <p className="text-xs text-slate-500">จำนวนครั้งที่บันทึก</p>
            <p className="mt-1 font-display text-2xl font-bold text-[#172B3A] tabular-nums">
              {logs.length} ขวด
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">ปริมาณน้ำรวม</p>
            <p className="mt-1 font-display text-2xl font-bold text-[#172B3A] tabular-nums">
              {(totalMl / 1000).toFixed(2)} ลิตร
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">เป้าหมายต่อวัน</p>
            <p className="mt-1 font-display text-2xl font-bold text-[#172B3A] tabular-nums">
              {(goalMl / 1000).toFixed(1)} ลิตร
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">ช่วงเวลาที่ดื่มบ่อย</p>
            <p className="mt-1 font-display text-2xl font-bold text-[#172B3A]">
              {logs.length === 0
                ? '—'
                : slotBreakdown.reduce((a, b) => (b.count > a.count ? b : a)).shortLabel}
            </p>
          </div>
        </div>
      </section>

      {/* Filter & Log Table */}
      <section className="rounded-3xl bg-white p-6 shadow-[0_12px_36px_rgba(14,116,144,0.06)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-lg font-semibold text-[#172B3A]">
            รายการทั้งหมด
          </h2>
          <div className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                filter === 'all'
                  ? 'bg-white text-[#172B3A] shadow-sm'
                  : 'text-slate-600 hover:text-[#172B3A]'
              }`}
            >
              ทั้งหมด ({logs.length})
            </button>
            {slotBreakdown.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setFilter(s.id)}
                className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  filter === s.id
                    ? 'bg-white text-[#172B3A] shadow-sm'
                    : 'text-slate-600 hover:text-[#172B3A]'
                }`}
              >
                {s.shortLabel} ({s.count})
              </button>
            ))}
          </div>
        </div>

        {filteredLogs.length === 0 ? (
          <div className="mt-6 rounded-2xl bg-slate-50 p-10 text-center">
            <Droplets className="mx-auto h-8 w-8 text-sky-400" />
            <p className="mt-3 text-sm font-medium text-slate-700">
              ยังไม่มีรายการดื่มน้ำในหมวดนี้
            </p>
            <p className="mt-1 text-xs text-slate-500">
              กลับไปที่แผนที่แล้วกดปุ่มดื่ม 1 ขวดเพื่อเริ่มสะสมก้าวเดิน
            </p>
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-slate-100">
            {filteredLogs.map((log) => {
              const slotLabel =
                TIME_SLOTS.find((s) => s.id === log.timeSlot)?.label ?? log.timeSlot;
              return (
                <li
                  key={log.id}
                  className="flex items-center justify-between gap-4 py-3.5"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-[#0284C7]">
                      <Droplets className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-display text-sm font-semibold text-[#172B3A]">
                        {log.note ?? `ดื่ม 1 ขวด${slotLabel}`}
                      </p>
                      <p className="text-xs text-slate-500 tabular-nums">
                        ด่านที่ {log.stepAfter} · {log.amountMl} มล. ·{' '}
                        {formatThaiDate(log.timestamp)} {formatThaiTime(log.timestamp)}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <span className="font-display text-sm font-semibold text-emerald-700 tabular-nums">
                      +{log.pointsEarned} แต้ม
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteLog(log.id)}
                      aria-label="ลบรายการนี้"
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
