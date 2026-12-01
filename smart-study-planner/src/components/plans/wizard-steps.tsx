import { Check } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

const STEPS = [
  { id: 0, label: 'Basics' },
  { id: 1, label: 'Topics' },
  { id: 2, label: 'Revisions' },
  { id: 3, label: 'Review' },
];

export function WizardSteps({ current }: { current: number }) {
  return (
    <ol className="flex items-center gap-2 mb-6">
      {STEPS.map((step, idx) => {
        const done = idx < current;
        const active = idx === current;
        return (
          <li key={step.id} className="flex-1">
            <div className="flex items-center gap-2">
              <div
                className={cn(
                  'h-7 w-7 rounded-full flex items-center justify-center text-xs font-medium border',
                  done && 'bg-primary border-primary text-primary-foreground',
                  active && 'border-primary text-primary',
                  !done && !active && 'border-muted text-muted-foreground',
                )}
              >
                {done ? <Check className="h-3.5 w-3.5" /> : idx + 1}
              </div>
              <span
                className={cn(
                  'text-sm hidden sm:inline',
                  active && 'font-medium',
                  !active && 'text-muted-foreground',
                )}
              >
                {step.label}
              </span>
            </div>
            {idx < STEPS.length - 1 && (
              <div
                className={cn(
                  'h-px mt-3.5 bg-border',
                  done && 'bg-primary',
                )}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}