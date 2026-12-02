import { useState, type FormEvent } from 'react';
import { ChevronDown, ChevronUp, Plus } from 'lucide-react';
import {
  DEFAULT_CATEGORIES,
  PRIORITIES,
  type Priority,
  type TodoCreateInput,
} from '../types/todo';

interface QuickAddBarProps {
  availableCategories: string[];
  disabled?: boolean;
  onAdd: (input: TodoCreateInput) => Promise<boolean>;
}

export function QuickAddBar({
  availableCategories,
  disabled = false,
  onAdd,
}: QuickAddBarProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>('Medium');
  const [category, setCategory] = useState<string>('Personal');
  const [dueDate, setDueDate] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const mergedCategories = Array.from(
    new Set([...DEFAULT_CATEGORIES, ...availableCategories])
  );

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed || isSubmitting || disabled) return;

    setIsSubmitting(true);
    try {
      const ok = await onAdd({
        title: trimmed,
        description: description.trim() || null,
        priority,
        category: category.trim() || 'Personal',
        due_date: dueDate || null,
      });

      if (ok) {
        setTitle('');
        setDescription('');
        setDueDate('');
        setPriority('Medium');
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section
      aria-label="Create new task"
      className="bg-[#FAF7F0] border border-[#5C1A26]/20 rounded-2xl p-4 sm:p-5 shadow-[0_6px_24px_rgba(74,20,30,0.06)]"
    >
      <form onSubmit={handleSubmit}>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1">
            <label htmlFor="quick-add-title" className="sr-only">
              Task title
            </label>
            <input
              id="quick-add-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Write a task and press Enter to add..."
              disabled={disabled || isSubmitting}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#F5F1E8] border border-[#5C1A26]/20 text-sm sm:text-base text-[#4A141E] placeholder:text-[#4A141E]/45 focus:outline-none focus:border-[#5C1A26] focus:ring-2 focus:ring-[#5C1A26]/15 transition-colors disabled:opacity-60"
            />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsExpanded((prev) => !prev)}
              aria-expanded={isExpanded}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#5C1A26]/25 bg-[#FAF7F0] text-xs font-medium text-[#5C1A26] hover:bg-[#F5F1E8] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5C1A26]"
            >
              <span>{isExpanded ? 'Less' : 'Details'}</span>
              {isExpanded ? (
                <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
              )}
            </button>

            <button
              type="submit"
              disabled={!title.trim() || isSubmitting || disabled}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-[#5C1A26] text-sm font-medium text-[#FAF7F0] hover:bg-[#4A141E] transition-colors whitespace-nowrap shrink-0 disabled:opacity-45 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A141E]"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{isSubmitting ? 'Adding...' : 'Add Task'}</span>
            </button>
          </div>
        </div>

        {isExpanded && (
          <div className="mt-4 pt-4 border-t border-[#5C1A26]/12 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-3">
              <label
                htmlFor="quick-add-description"
                className="block text-xs font-medium text-[#4A141E]/80 mb-1.5"
              >
                Notes
              </label>
              <textarea
                id="quick-add-description"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Optional context, links, or sub-steps..."
                disabled={disabled || isSubmitting}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F1E8] border border-[#5C1A26]/20 text-sm text-[#4A141E] placeholder:text-[#4A141E]/45 focus:outline-none focus:border-[#5C1A26] focus:ring-2 focus:ring-[#5C1A26]/15 resize-y"
              />
            </div>

            <div>
              <span className="block text-xs font-medium text-[#4A141E]/80 mb-1.5">
                Priority
              </span>
              <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#F5F1E8] border border-[#5C1A26]/15">
                {PRIORITIES.map((p) => {
                  const active = priority === p;
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPriority(p)}
                      className={`py-2 px-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#5C1A26] text-[#FAF7F0]'
                          : 'text-[#4A141E]/75 hover:text-[#4A141E] hover:bg-[#FAF7F0]/70'
                      }`}
                    >
                      {p}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="quick-add-category"
                className="block text-xs font-medium text-[#4A141E]/80 mb-1.5"
              >
                Category
              </label>
              <select
                id="quick-add-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#F5F1E8] border border-[#5C1A26]/20 text-sm text-[#4A141E] focus:outline-none focus:border-[#5C1A26] focus:ring-2 focus:ring-[#5C1A26]/15"
              >
                {mergedCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="quick-add-due-date"
                className="block text-xs font-medium text-[#4A141E]/80 mb-1.5"
              >
                Due Date
              </label>
              <input
                id="quick-add-due-date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#F5F1E8] border border-[#5C1A26]/20 text-sm text-[#4A141E] focus:outline-none focus:border-[#5C1A26] focus:ring-2 focus:ring-[#5C1A26]/15"
              />
            </div>
          </div>
        )}
      </form>
    </section>
  );
}
