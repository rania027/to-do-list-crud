import { requireSupabase } from '../lib/supabase';
import type { Todo, TodoCreateInput, TodoUpdateInput } from '../types/todo';

function formatSupabaseError(error: { message: string; code?: string }, fallback: string): Error {
  if (error.code === '42P01') {
    return new Error(
      'The "todos" table was not found in Supabase. Run the SQL schema in your Supabase SQL Editor to create it.'
    );
  }
  if (error.code === '42501') {
    return new Error(
      'Permission denied by Supabase Row Level Security (RLS). Ensure the public RLS policies from the SQL schema are applied.'
    );
  }
  return new Error(error.message || fallback);
}

export async function fetchTodos(): Promise<Todo[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('todos')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    throw formatSupabaseError(error, 'Failed to load tasks from Supabase.');
  }

  return (data ?? []) as Todo[];
}

export async function createTodo(input: TodoCreateInput): Promise<Todo> {
  const client = requireSupabase();
  const payload = {
    title: input.title.trim(),
    description: input.description?.trim() ? input.description.trim() : null,
    priority: input.priority ?? 'Medium',
    category: input.category?.trim() || 'Personal',
    due_date: input.due_date || null,
    is_completed: false,
  };

  const { data, error } = await client
    .from('todos')
    .insert(payload)
    .select('*')
    .single();

  if (error) {
    throw formatSupabaseError(error, 'Failed to create task.');
  }

  return data as Todo;
}

export async function restoreTodo(todo: Todo): Promise<Todo> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('todos')
    .insert({
      id: todo.id,
      title: todo.title,
      description: todo.description,
      priority: todo.priority,
      category: todo.category,
      due_date: todo.due_date,
      is_completed: todo.is_completed,
      created_at: todo.created_at,
    })
    .select('*')
    .single();

  if (error) {
    throw formatSupabaseError(error, 'Failed to restore deleted task.');
  }

  return data as Todo;
}

export async function updateTodo(id: string, updates: TodoUpdateInput): Promise<Todo> {
  const client = requireSupabase();
  const payload: Record<string, unknown> = {};

  if (updates.title !== undefined) payload.title = updates.title.trim();
  if (updates.description !== undefined) {
    payload.description = updates.description?.trim() ? updates.description.trim() : null;
  }
  if (updates.priority !== undefined) payload.priority = updates.priority;
  if (updates.category !== undefined) payload.category = updates.category.trim() || 'Personal';
  if (updates.due_date !== undefined) payload.due_date = updates.due_date || null;
  if (updates.is_completed !== undefined) payload.is_completed = updates.is_completed;

  const { data, error } = await client
    .from('todos')
    .update(payload)
    .eq('id', id)
    .select('*')
    .single();

  if (error) {
    throw formatSupabaseError(error, 'Failed to update task.');
  }

  return data as Todo;
}

export async function deleteTodo(id: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('todos').delete().eq('id', id);

  if (error) {
    throw formatSupabaseError(error, 'Failed to delete task.');
  }
}

export async function clearCompletedTodos(ids: string[]): Promise<void> {
  if (ids.length === 0) return;
  const client = requireSupabase();
  const { error } = await client.from('todos').delete().in('id', ids);

  if (error) {
    throw formatSupabaseError(error, 'Failed to clear completed tasks.');
  }
}
