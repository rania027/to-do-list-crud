import { Calendar, Check, Pencil, Trash2 } from 'lucide-react';
import type { Priority, Todo } from '../types/todo';
import {
  formatCreatedDate,
  formatDueDateLabel,
  isTaskDueToday,
  isTaskOverdue,
} from '../utils/dateUtils';

interface TodoCardProps {
  todo: Todo;
  onToggleComplete: (todo: Todo) => void;
  onEdit: (todo: Todo) => void;
  onDelete: (todo: Todo) => void;
}

function getPriorityBadgeClasses(priority: Priority, isCompleted: boolean): string {
  if (isCompleted) {
    return 'border border-[#5C1A26]/20 text-[#4A141E]/50 bg-transparent font-normal';
  }
  switch (priority) {
    case 'High':
      return 'bg-[#5C1A26] text-[#FAF7F0] border border-[#5C1A26] font-semibold';
    case 'Medium':
      return 'bg-transparent text-[#5C1A26] border border-[#5C1A26]/65 font-medium';
    case 'Low':
      return 'bg-[#F5F1E8] text-[#4A141E]/75 border border-[#5C1A26]/25 font-normal';
  }
}

export function TodoCard({
  todo,
  onToggleComplete,
  onEdit,
  onDelete,
}: TodoCardProps) {
  const overdue = isTaskOverdue(todo.due_date, todo.is_completed);
  const dueToday = !todo.is_completed && isTaskDueToday(todo.due_date);
  const dueDateLabel = formatDueDateLabel(todo.due_date);

  const cardBorderClass = todo.is_completed
    ? 'border-[#5C1A26]/12 bg-[#F5F1E8]/90'
    : overdue
      ? 'border-[#5C1A26]/60 bg-[#FAF7F0]'
      : todo.priority === 'High'
        ? 'border-[#5C1A26]/40 bg-[#FAF7F0]'
        : 'border-[#5C1A26]/20 bg-[#FAF7F0]';

  return (
    <article
      className={`group rounded-2xl border p-4 sm:p-5 transition-colors duration-150 shadow-[0_4px_18px_rgba(74,20,30,0.05)] ${cardBorderClass}`}
    >
      <div className="flex items-start gap-3.5 sm:gap-4">
        {/* Custom Accessible Checkbox (44px tap zone) */}
        <button
          type="button"
          role="checkbox"
          aria-checked={todo.is_completed}
          aria-label={
            todo.is_completed
              ? `Mark "${todo.title}" as active`
              : `Mark "${todo.title}" as completed`
          }
          onClick={() => onToggleComplete(todo)}
          className="mt-0.5 -m-2 p-2 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5C1A26] shrink-0"
        >
          <span
            className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors duration-150 ${
              todo.is_completed
                ? 'bg-[#5C1A26] border-[#5C1A26] text-[#FAF7F0]'
                : 'bg-[#FAF7F0] border-[#5C1A26]/55 group-hover:border-[#5C1A26]'
            }`}
          >
            {todo.is_completed && (
              <Check className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />
            )}
          </span>
        </button>

        {/* Main Content */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-start justify-between gap-2.5">
            <h2
              className={`text-base leading-snug break-words transition-opacity ${
                todo.is_completed
                  ? 'line-through text-[#4A141E]/50 font-normal'
                  : todo.priority === 'High'
                    ? 'text-[#4A141E] font-semibold'
                    : 'text-[#4A141E] font-medium'
              }`}
            >
              {todo.title}
            </h2>

            <span
              className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] leading-tight whitespace-nowrap shrink-0 ${getPriorityBadgeClasses(
                todo.priority,
                todo.is_completed
              )}`}
            >
              {todo.priority}
            </span>
          </div>

          {todo.description && (
            <p
              className={`mt-1.5 text-sm leading-relaxed whitespace-pre-line break-words ${
                todo.is_completed ? 'text-[#4A141E]/45' : 'text-[#4A141E]/75'
              }`}
            >
              {todo.description}
            </p>
          )}

          {/* Metadata & Actions Footer */}
          <div className="mt-3 pt-3 border-t border-[#5C1A26]/10 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#4A141E]/70">
              <span className="font-medium text-[#4A141E]/85">
                {todo.category}
              </span>

              {dueDateLabel && (
                <>
                  <span className="text-[#5C1A26]/30" aria-hidden="true">
                    ·
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 tabular-nums ${
                      overdue
                        ? 'font-semibold text-[#4A141E]'
                        : dueToday
                          ? 'font-semibold text-[#5C1A26]'
                          : ''
                    }`}
                  >
                    <Calendar className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span
                      className={
                        overdue
                          ? 'underline decoration-[#5C1A26]/60 underline-offset-4'
                          : ''
                      }
                    >
                      {dueDateLabel}
                    </span>
                    {overdue && (
                      <span className="ml-0.5 px-1.5 py-0.5 rounded border border-[#5C1A26] text-[10px] font-semibold uppercase tracking-wide text-[#5C1A26]">
                        Overdue
                      </span>
                    )}
                  </span>
                </>
              )}

              <span className="text-[#5C1A26]/30" aria-hidden="true">
                ·
              </span>
              <span className="tabular-nums text-[#4A141E]/55">
                Added {formatCreatedDate(todo.created_at)}
              </span>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => onEdit(todo)}
                aria-label={`Edit "${todo.title}"`}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] rounded-lg text-xs font-medium text-[#5C1A26]/80 hover:text-[#5C1A26] hover:bg-[#5C1A26]/10 transition-colors whitespace-nowrap"
              >
                <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => onDelete(todo)}
                aria-label={`Delete "${todo.title}"`}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] rounded-lg text-xs font-medium text-[#5C1A26]/80 hover:text-[#FAF7F0] hover:bg-[#5C1A26] transition-colors whitespace-nowrap"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Delete</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
