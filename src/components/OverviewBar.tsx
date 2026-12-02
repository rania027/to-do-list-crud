import { Database } from 'lucide-react';

interface OverviewBarProps {
  totalCount: number;
  activeCount: number;
  completedCount: number;
  isConfigured: boolean;
  onOpenSetup: () => void;
}

export function OverviewBar({
  totalCount,
  activeCount,
  completedCount,
  isConfigured,
  onOpenSetup,
}: OverviewBarProps) {
  const completionPct =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <header className="bg-[#FAF7F0] border border-[#5C1A26]/20 rounded-2xl p-6 sm:p-8 shadow-[0_8px_30px_rgba(74,20,30,0.08)]">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#4A141E] text-balance">
            Verdant Ledger
          </h1>
          <p className="mt-1.5 text-sm text-[#4A141E]/70">
            A calm, deliberate workspace for your daily priorities.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenSetup}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[40px] rounded-lg border border-[#5C1A26]/30 bg-[#F5F1E8] text-xs font-medium text-[#5C1A26] hover:bg-[#5C1A26] hover:text-[#FAF7F0] transition-colors duration-150 whitespace-nowrap shrink-0 self-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5C1A26]"
        >
          <Database className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{isConfigured ? 'Database Schema' : 'Connect Supabase'}</span>
        </button>
      </div>

      {/* Compact Summary Metrics & Progress Bar */}
      <div className="mt-6 pt-5 border-t border-[#5C1A26]/12 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <dl className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
          <div className="flex items-baseline gap-2">
            <dt className="text-[#4A141E]/65">Total</dt>
            <dd className="font-serif text-xl font-semibold text-[#4A141E] tabular-nums">
              {totalCount}
            </dd>
          </div>
          <span className="text-[#5C1A26]/25 select-none" aria-hidden="true">
            /
          </span>
          <div className="flex items-baseline gap-2">
            <dt className="text-[#4A141E]/65">Active</dt>
            <dd className="font-serif text-xl font-semibold text-[#5C1A26] tabular-nums">
              {activeCount}
            </dd>
          </div>
          <span className="text-[#5C1A26]/25 select-none" aria-hidden="true">
            /
          </span>
          <div className="flex items-baseline gap-2">
            <dt className="text-[#4A141E]/65">Completed</dt>
            <dd className="font-serif text-xl font-semibold text-[#4A141E] tabular-nums">
              {completedCount}
            </dd>
          </div>
        </dl>

        <div className="flex items-center gap-3 sm:min-w-[220px]">
          <div
            className="flex-1 h-2 rounded-full bg-[#5C1A26]/12 overflow-hidden"
            role="progressbar"
            aria-valuenow={completionPct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Task completion progress"
          >
            <div
              className="h-full rounded-full bg-[#5C1A26] transition-[width] duration-300 ease-out"
              style={{ width: `${completionPct}%` }}
            />
          </div>
          <span className="text-xs font-medium text-[#4A141E]/80 tabular-nums whitespace-nowrap shrink-0 w-9 text-right">
            {completionPct}%
          </span>
        </div>
      </div>
    </header>
  );
}
