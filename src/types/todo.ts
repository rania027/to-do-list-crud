export type Priority = 'Low' | 'Medium' | 'High';

export const PRIORITIES: readonly Priority[] = ['Low', 'Medium', 'High'] as const;

export const DEFAULT_CATEGORIES: readonly string[] = [
  'Work',
  'Personal',
  'Errands',
  'Goals',
] as const;

export type StatusFilter = 'all' | 'active' | 'completed';

export type SortField = 'created_at' | 'due_date' | 'priority';

export type SortDirection = 'asc' | 'desc';

export interface Todo {
  id: string;
  title: string;
  description: string | null;
  priority: Priority;
  category: string;
  due_date: string | null;
  is_completed: boolean;
  created_at: string;
}

export interface TodoCreateInput {
  title: string;
  description?: string | null;
  priority?: Priority;
  category?: string;
  due_date?: string | null;
}

export interface TodoUpdateInput {
  title?: string;
  description?: string | null;
  priority?: Priority;
  category?: string;
  due_date?: string | null;
  is_completed?: boolean;
}
