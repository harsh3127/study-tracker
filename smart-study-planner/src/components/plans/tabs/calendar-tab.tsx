'use client';

import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils/cn';
import { isoRange, prettyDate } from '@/lib/utils/date';
import type { Database } from '@/types/database';

type Plan = Database['public']['Tables']['study_plans']['Row'];
type Session = Database['public']['Tables']['study_sessions']['Row'];

const WEEKDAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function CalendarTab({ plan, sessions }: { plan: Plan; sessions: Session[] }) {
  const today = new Intl.DateTimeFormat('en-CA', {
    timeZone: plan.timezone, year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(new Date());

  const [cursor, setCursor] = useState(() => {
    const [y, m] = today.split('-').map(Number);
    return { year: y, month: m };
  });

  const byDate = useMemo(() => {
    const map = new Map<string, Session[]>();
    for (const s of sessions) {
      const arr = map.get(s.scheduled_date) ?? [];
      arr.push(s);
      map.set(s.scheduled_date, arr);
    }
    return map;
  }, [sessions]);

  const grid = useMemo(() => buildMonthGrid(cursor.year, cursor.month), [cursor]);

  function shift(delta: number) {
    let m = cursor.month + delta;
    let y = cursor.year;
    while (m < 1) { m += 12; y -= 1; }
    while (m > 12) { m -= 12; y += 1; }
    setCursor({ year: y, month: m });
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="icon" onClick={() => shift(-1)}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <h3 className="font-semibold">
          {new Date(cursor.year, cursor.month - 1).toLocaleDateString('en-US', {
            month: 'long', year: 'numeric',
          })}
        </h3>
        <Button variant="ghost" size="icon" onClick={() => shift(1)}>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-xs text-muted-foreground">
        {WEEKDAY_LABELS.map(d => <div key={d} className="text-center py-1">{d}</div>)}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {grid.map(cell => {
          const list = cell.iso ? byDate.get(cell.iso) ?? [] : [];
          const total = list.reduce((a, s) => a + s.estimated_minutes, 0);
          const overloaded = total > plan.daily_available_minutes;
          const isToday = cell.iso === today;

          return (
            <div
              key={cell.key}
              className={cn(
                'aspect-square rounded-md border text-xs flex flex-col p-1 min-h-[52px]',
                cell.inMonth ? 'bg-card' : 'bg-muted/30 text-muted-foreground',
                isToday && 'ring-2 ring-primary',
                overloaded && 'border-destructive/40 bg-destructive/5',
              )}
            >
              <div className="text-[11px] font-medium">
                {cell.day}
              </div>
              {list.length > 0 && (
                <div className="mt-auto space-y-0.5">
                  <div className="h-1 bg-primary rounded-full" style={{
                    width: `${Math.min(100, (total / plan.daily_available_minutes) * 100)}%`,
                  }} />
                  <div className="text-[9px] text-muted-foreground tabular-nums">
                    {list.length}t
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <span className="inline-block h-2 w-2 rounded-sm bg-primary" /> Learning/Revision task
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="inline-block h-2 w-2 rounded-sm bg-destructive" /> Overloaded day
        </span>
      </div>
    </div>
  );
}

function buildMonthGrid(year: number, month: number) {
  const first = new Date(year, month - 1, 1);
  const startDow = (first.getDay() + 6) % 7; // Mon=0
  const daysInMonth = new Date(year, month, 0).getDate();
  const cells: { key: string; day: number; iso: string | null; inMonth: boolean }[] = [];

  for (let i = 0; i < startDow; i++) {
    const d = new Date(year, month - 1, 1 - (startDow - i));
    cells.push({
      key: d.toISOString(),
      day: d.getDate(),
      iso: d.toISOString().slice(0, 10),
      inMonth: false,
    });
  }
  for (let day = 1; day <= daysInMonth; day++) {
    const d = new Date(year, month - 1, day);
    cells.push({
      key: d.toISOString(),
      day,
      iso: d.toISOString().slice(0, 10),
      inMonth: true,
    });
  }
  while (cells.length % 7 !== 0) {
    const last = new Date(cells[cells.length - 1].key);
    last.setDate(last.getDate() + 1);
    cells.push({
      key: last.toISOString(),
      day: last.getDate(),
      iso: last.toISOString().slice(0, 10),
      inMonth: false,
    });
  }
  return cells;
}