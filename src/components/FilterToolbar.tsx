import { useState } from 'react';
import { ArrowUpDown, Search, Trash2, X } from 'lucide-react';
import {
  PRIORITIES,
  type Priority,
  type SortDirection,
  type SortField,
  type StatusFilter,
} from '../types/todo';

interface FilterToolbarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  statusFilter: StatusFilter;
  onStatusFilterChange: (value: StatusFilter) => void;
  priorityFilter: Priority | 'All';
  onPriorityFilterChange: (value: Priority | 'All') => void;
  categoryFilter: string;
  onCategoryFilterChange: (value: string) => void;
  categories: string[];
  sortField: SortField;
  onSortFieldChange: (value: SortField) => void;
  sortDirection: SortDirection;
  onToggleSortDirection: () => void;
  completedCount: number;
  onClearCompleted: () => Promise<void>;
}

export function FilterToolbar({
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  priorityFilter,
  onPriorityFilterChange,
  categoryFilter,
  onCategoryFilterChange,
  categories,
  sortField,
  onSortFieldChange,
  sortDirection,
  onToggleSortDirection,
  completedCount,
  onClearCompleted,
}: FilterToolbarProps) {
  const [confirmClear, setConfirmClear] = useState(false);
  const [isClearing, setIsClearing] = useState(false);

  async function handleConfirmClear() {
    setIsClearing(true);
    try {
      await onClearCompleted();
      setConfirmClear(false);
    } finally {
      setIsClearing(false);
    }
  }

  return (
    <section
      aria-label="Filter and sort tasks"
      className="bg-[#FAF7F0] border border-[#5C1A26]/20 rounded-2xl p-4 sm:p-5 space-y-4 shadow-[0_6px_24px_rgba(74,20,30,0.05)]"
    >
      {/* Row 1: Search + Status Segmented Control */}
      <div className="flex flex-col md:flex-row md:items-center gap-3 justify-between">
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 text-[#4A141E]/50 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <label htmlFor="task-search" className="sr-only">
            Search tasks
          </label>
          <input
            id="task-search"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by title, notes, or category..."
            className="w-full min-h-[42px] pl-10 pr-9 py-2 rounded-xl bg-[#F5F1E8] border border-[#5C1A26]/20 text-sm text-[#4A141E] placeholder:text-[#4A141E]/45 focus:outline-none focus:border-[#5C1A26] focus:ring-2 focus:ring-[#5C1A26]/15"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-[#4A141E]/60 hover:text-[#4A141E] hover:bg-[#5C1A26]/10 transition-colors"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        <div
          role="group"
          aria-label="Filter by completion status"
          className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#F5F1E8] border border-[#5C1A26]/15 self-start md:self-auto"
        >
          {(
            [
              { value: 'all', label: 'All' },
              { value: 'active', label: 'Active' },
              { value: 'completed', label: 'Completed' },
            ] as const
          ).map((tab) => {
            const active = statusFilter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => onStatusFilterChange(tab.value)}
                aria-pressed={active}
                className={`px-3.5 py-2 min-h-[36px] rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#5C1A26] text-[#FAF7F0]'
                    : 'text-[#4A141E]/75 hover:text-[#4A141E] hover:bg-[#FAF7F0]/70'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Row 2: Priority, Category, Sort, Clear Completed */}
      <div className="pt-3 border-t border-[#5C1A26]/12 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5">
            <label
              htmlFor="filter-priority"
              className="text-xs font-medium text-[#4A141E]/70 whitespace-nowrap"
            >
              Priority
            </label>
            <select
              id="filter-priority"
              value={priorityFilter}
              onChange={(e) =>
                onPriorityFilterChange(e.target.value as Priority | 'All')
              }
              className="min-h-[38px] px-2.5 py-1.5 rounded-lg bg-[#F5F1E8] border border-[#5C1A26]/20 text-xs font-medium text-[#4A141E] focus:outline-none focus:border-[#5C1A26]"
            >
              <option value="All">All Priorities</option>
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <label
              htmlFor="filter-category"
              className="text-xs font-medium text-[#4A141E]/70 whitespace-nowrap"
            >
              Category
            </label>
            <select
              id="filter-category"
              value={categoryFilter}
              onChange={(e) => onCategoryFilterChange(e.target.value)}
              className="min-h-[38px] px-2.5 py-1.5 rounded-lg bg-[#F5F1E8] border border-[#5C1A26]/20 text-xs font-medium text-[#4A141E] focus:outline-none focus:border-[#5C1A26]"
            >
              <option value="All">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <label
              htmlFor="sort-field"
              className="text-xs font-medium text-[#4A141E]/70 whitespace-nowrap"
            >
              Sort
            </label>
            <select
              id="sort-field"
              value={sortField}
              onChange={(e) => onSortFieldChange(e.target.value as SortField)}
              className="min-h-[38px] px-2.5 py-1.5 rounded-lg bg-[#F5F1E8] border border-[#5C1A26]/20 text-xs font-medium text-[#4A141E] focus:outline-none focus:border-[#5C1A26]"
            >
              <option value="created_at">Created Date</option>
              <option value="due_date">Due Date</option>
              <option value="priority">Priority</option>
            </select>
            <button
              type="button"
              onClick={onToggleSortDirection}
              title={
                sortDirection === 'asc'
                  ? 'Ascending order (click to reverse)'
                  : 'Descending order (click to reverse)'
              }
              aria-label={`Sort direction: ${
                sortDirection === 'asc' ? 'ascending' : 'descending'
              }`}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[38px] rounded-lg bg-[#F5F1E8] border border-[#5C1A26]/20 text-xs font-medium text-[#4A141E] hover:border-[#5C1A26]/50 transition-colors whitespace-nowrap shrink-0"
            >
              <ArrowUpDown className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{sortDirection === 'asc' ? 'Asc' : 'Desc'}</span>
            </button>
          </div>
        </div>

        {completedCount > 0 && (
          <div className="flex items-center gap-2 shrink-0">
            {confirmClear ? (
              <div className="inline-flex items-center gap-2">
                <span className="text-xs font-medium text-[#4A141E]">
                  Remove {completedCount} completed?
                </span>
                <button
                  type="button"
                  onClick={handleConfirmClear}
                  disabled={isClearing}
                  className="px-3 py-1.5 min-h-[36px] rounded-lg bg-[#5C1A26] text-xs font-medium text-[#FAF7F0] hover:bg-[#4A141E] transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
                >
                  {isClearing ? 'Clearing...' : 'Confirm'}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  disabled={isClearing}
                  className="px-2.5 py-1.5 min-h-[36px] rounded-lg border border-[#5C1A26]/25 text-xs font-medium text-[#4A141E] hover:bg-[#F5F1E8] transition-colors whitespace-nowrap shrink-0"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-lg border border-[#5C1A26]/30 text-xs font-medium text-[#5C1A26] hover:bg-[#5C1A26] hover:text-[#FAF7F0] transition-colors whitespace-nowrap shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Clear Completed ({completedCount})</span>
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
