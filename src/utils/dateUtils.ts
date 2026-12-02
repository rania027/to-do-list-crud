/**
 * Parses a date string ("YYYY-MM-DD" or ISO timestamp) into a local Date
 * normalized to midnight (00:00:00) so overdue comparisons never drift by UTC offset.
 */
export function parseDueDateLocal(dueDate: string | null): Date | null {
  if (!dueDate) return null;
  const datePart = dueDate.slice(0, 10);
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(datePart);
  if (!match) {
    const fallback = new Date(dueDate);
    if (Number.isNaN(fallback.getTime())) return null;
    return new Date(fallback.getFullYear(), fallback.getMonth(), fallback.getDate());
  }
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  return new Date(year, month, day);
}

export function toDateInputValue(dueDate: string | null): string {
  if (!dueDate) return '';
  return dueDate.slice(0, 10);
}

export function getTodayLocal(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

export function isTaskOverdue(dueDate: string | null, isCompleted: boolean): boolean {
  if (isCompleted || !dueDate) return false;
  const parsed = parseDueDateLocal(dueDate);
  if (!parsed) return false;
  return parsed.getTime() < getTodayLocal().getTime();
}

export function isTaskDueToday(dueDate: string | null): boolean {
  if (!dueDate) return false;
  const parsed = parseDueDateLocal(dueDate);
  if (!parsed) return false;
  return parsed.getTime() === getTodayLocal().getTime();
}

export function formatDueDateLabel(dueDate: string | null): string {
  const parsed = parseDueDateLocal(dueDate);
  if (!parsed) return '';

  const today = getTodayLocal();
  const diffDays = Math.round((parsed.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Tomorrow';
  if (diffDays === -1) return 'Yesterday';

  const sameYear = parsed.getFullYear() === today.getFullYear();
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    ...(sameYear ? {} : { year: 'numeric' }),
  });
}

export function formatCreatedDate(isoString: string): string {
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) return '';
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}
