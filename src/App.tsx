/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, RotateCcw, X } from 'lucide-react';
import { FilterToolbar } from './components/FilterToolbar';
import { OverviewBar } from './components/OverviewBar';
import { QuickAddBar } from './components/QuickAddBar';
import { SetupGuideModal } from './components/SetupGuideModal';
import { TodoCard } from './components/TodoCard';
import { TodoModal } from './components/TodoModal';
import { isSupabaseConfigured } from './lib/supabase';
import {
  clearCompletedTodos,
  createTodo,
  deleteTodo,
  fetchTodos,
  restoreTodo,
  updateTodo,
} from './services/todoService';
import {
  DEFAULT_CATEGORIES,
  type Priority,
  type SortDirection,
  type SortField,
  type StatusFilter,
  type Todo,
  type TodoCreateInput,
  type TodoUpdateInput,
} from './types/todo';
import { parseDueDateLocal } from './utils/dateUtils';

const PRIORITY_RANK: Record<Priority, number> = {
  High: 3,
  Medium: 2,
  Low: 1,
};

export default function App() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(isSupabaseConfigured);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  // Filters & Sorting
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [priorityFilter, setPriorityFilter] = useState<Priority | 'All'>('All');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [sortField, setSortField] = useState<SortField>('created_at');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

  // Modals
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const [isSetupOpen, setIsSetupOpen] = useState(false);

  // Undo Delete Toast
  const [deletedUndoItem, setDeletedUndoItem] = useState<Todo | null>(null);
  const [isRestoringUndo, setIsRestoringUndo] = useState(false);
  const undoTimerRef = useRef<number | null>(null);

  const loadTodos = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setErrorBanner(null);
    try {
      const data = await fetchTodos();
      setTodos(data);
    } catch (err) {
      setErrorBanner(
        err instanceof Error ? err.message : 'Unable to fetch tasks from Supabase.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadTodos();
  }, [loadTodos]);

  useEffect(() => {
    return () => {
      if (undoTimerRef.current !== null) {
        window.clearTimeout(undoTimerRef.current);
      }
    };
  }, []);

  // Derived Counts
  const totalCount = todos.length;
  const completedCount = useMemo(
    () => todos.filter((t) => t.is_completed).length,
    [todos]
  );
  const activeCount = totalCount - completedCount;

  // Dynamic category list combining defaults + existing tasks
  const availableCategories = useMemo(() => {
    const set = new Set<string>(DEFAULT_CATEGORIES);
    for (const todo of todos) {
      if (todo.category?.trim()) set.add(todo.category.trim());
    }
    return Array.from(set);
  }, [todos]);

  // Filtered & Sorted list
  const visibleTodos = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = todos.filter((todo) => {
      if (statusFilter === 'active' && todo.is_completed) return false;
      if (statusFilter === 'completed' && !todo.is_completed) return false;
      if (priorityFilter !== 'All' && todo.priority !== priorityFilter) {
        return false;
      }
      if (categoryFilter !== 'All' && todo.category !== categoryFilter) {
        return false;
      }
      if (query) {
        const haystack = `${todo.title} ${todo.description ?? ''} ${todo.category}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });

    const factor = sortDirection === 'asc' ? 1 : -1;

    return [...filtered].sort((a, b) => {
      if (sortField === 'priority') {
        const diff = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
        if (diff !== 0) return diff * factor;
        return b.created_at.localeCompare(a.created_at);
      }

      if (sortField === 'due_date') {
        const dateA = parseDueDateLocal(a.due_date);
        const dateB = parseDueDateLocal(b.due_date);
        if (!dateA && !dateB) return b.created_at.localeCompare(a.created_at);
        if (!dateA) return 1; // Keep tasks without due date at the bottom
        if (!dateB) return -1;
        const diff = dateA.getTime() - dateB.getTime();
        if (diff !== 0) return diff * factor;
        return b.created_at.localeCompare(a.created_at);
      }

      const timeA = new Date(a.created_at).getTime();
      const timeB = new Date(b.created_at).getTime();
      return (timeA - timeB) * factor;
    });
  }, [
    todos,
    searchQuery,
    statusFilter,
    priorityFilter,
    categoryFilter,
    sortField,
    sortDirection,
  ]);

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    statusFilter !== 'all' ||
    priorityFilter !== 'All' ||
    categoryFilter !== 'All';

  function resetFilters() {
    setSearchQuery('');
    setStatusFilter('all');
    setPriorityFilter('All');
    setCategoryFilter('All');
  }

  // CRUD Handlers with Optimistic Updates
  async function handleAddTodo(input: TodoCreateInput): Promise<boolean> {
    if (!isSupabaseConfigured) {
      setIsSetupOpen(true);
      return false;
    }

    setErrorBanner(null);
    const optimisticId = `temp-${crypto.randomUUID()}`;
    const optimisticTodo: Todo = {
      id: optimisticId,
      title: input.title.trim(),
      description: input.description?.trim() ? input.description.trim() : null,
      priority: input.priority ?? 'Medium',
      category: input.category?.trim() || 'Personal',
      due_date: input.due_date || null,
      is_completed: false,
      created_at: new Date().toISOString(),
    };

    setTodos((prev) => [optimisticTodo, ...prev]);

    try {
      const created = await createTodo(input);
      setTodos((prev) =>
        prev.map((item) => (item.id === optimisticId ? created : item))
      );
      return true;
    } catch (err) {
      setTodos((prev) => prev.filter((item) => item.id !== optimisticId));
      setErrorBanner(
        err instanceof Error ? err.message : 'Failed to save new task.'
      );
      return false;
    }
  }

  async function handleToggleComplete(todo: Todo) {
    setErrorBanner(null);
    const nextCompleted = !todo.is_completed;

    setTodos((prev) =>
      prev.map((item) =>
        item.id === todo.id ? { ...item, is_completed: nextCompleted } : item
      )
    );

    try {
      const updated = await updateTodo(todo.id, { is_completed: nextCompleted });
      setTodos((prev) =>
        prev.map((item) => (item.id === todo.id ? updated : item))
      );
    } catch (err) {
      setTodos((prev) =>
        prev.map((item) =>
          item.id === todo.id ? { ...item, is_completed: todo.is_completed } : item
        )
      );
      setErrorBanner(
        err instanceof Error ? err.message : 'Failed to update task status.'
      );
    }
  }

  async function handleSaveEdit(
    id: string,
    updates: TodoUpdateInput
  ): Promise<boolean> {
    setErrorBanner(null);
    const previous = todos.find((t) => t.id === id);
    if (!previous) return false;

    const optimistic: Todo = {
      ...previous,
      title: updates.title ?? previous.title,
      description:
        updates.description !== undefined
          ? updates.description
          : previous.description,
      priority: updates.priority ?? previous.priority,
      category: updates.category ?? previous.category,
      due_date:
        updates.due_date !== undefined ? updates.due_date : previous.due_date,
      is_completed:
        updates.is_completed !== undefined
          ? updates.is_completed
          : previous.is_completed,
    };

    setTodos((prev) => prev.map((item) => (item.id === id ? optimistic : item)));

    try {
      const updated = await updateTodo(id, updates);
      setTodos((prev) => prev.map((item) => (item.id === id ? updated : item)));
      return true;
    } catch (err) {
      setTodos((prev) => prev.map((item) => (item.id === id ? previous : item)));
      setErrorBanner(
        err instanceof Error ? err.message : 'Failed to update task.'
      );
      return false;
    }
  }

  async function handleDeleteTodo(todo: Todo) {
    setErrorBanner(null);
    const previousIndex = todos.findIndex((item) => item.id === todo.id);
    setTodos((prev) => prev.filter((item) => item.id !== todo.id));

    try {
      await deleteTodo(todo.id);

      if (undoTimerRef.current !== null) {
        window.clearTimeout(undoTimerRef.current);
      }
      setDeletedUndoItem(todo);
      undoTimerRef.current = window.setTimeout(() => {
        setDeletedUndoItem(null);
        undoTimerRef.current = null;
      }, 6000);
    } catch (err) {
      setTodos((prev) => {
        const next = [...prev];
        const insertAt =
          previousIndex >= 0 && previousIndex <= next.length
            ? previousIndex
            : 0;
        next.splice(insertAt, 0, todo);
        return next;
      });
      setErrorBanner(
        err instanceof Error ? err.message : 'Failed to delete task.'
      );
    }
  }

  async function handleUndoDelete() {
    if (!deletedUndoItem || isRestoringUndo) return;
    const itemToRestore = deletedUndoItem;

    if (undoTimerRef.current !== null) {
      window.clearTimeout(undoTimerRef.current);
      undoTimerRef.current = null;
    }

    setIsRestoringUndo(true);
    setErrorBanner(null);
    setTodos((prev) => [itemToRestore, ...prev]);

    try {
      const restored = await restoreTodo(itemToRestore);
      setTodos((prev) =>
        prev.map((item) => (item.id === itemToRestore.id ? restored : item))
      );
      setDeletedUndoItem(null);
    } catch (err) {
      setTodos((prev) => prev.filter((item) => item.id !== itemToRestore.id));
      setErrorBanner(
        err instanceof Error ? err.message : 'Failed to restore deleted task.'
      );
    } finally {
      setIsRestoringUndo(false);
    }
  }

  async function handleClearCompleted() {
    setErrorBanner(null);
    const completedItems = todos.filter((t) => t.is_completed);
    if (completedItems.length === 0) return;

    const completedIds = completedItems.map((t) => t.id);
    const snapshot = todos;
    setTodos((prev) => prev.filter((t) => !t.is_completed));

    try {
      await clearCompletedTodos(completedIds);
    } catch (err) {
      setTodos(snapshot);
      setErrorBanner(
        err instanceof Error ? err.message : 'Failed to clear completed tasks.'
      );
    }
  }

  function handleSortFieldChange(field: SortField) {
    setSortField(field);
    if (field === 'due_date') {
      setSortDirection('asc');
    } else {
      setSortDirection('desc');
    }
  }

  return (
    <div className="min-h-screen bg-[#9CAF88] text-[#4A141E]">
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-5">
        <OverviewBar
          totalCount={totalCount}
          activeCount={activeCount}
          completedCount={completedCount}
          isConfigured={isSupabaseConfigured}
          onOpenSetup={() => setIsSetupOpen(true)}
        />

        {/* Unconfigured Supabase Setup Notice */}
        {!isSupabaseConfigured && (
          <div
            role="region"
            aria-label="Supabase configuration required"
            className="bg-[#FAF7F0] border-2 border-[#5C1A26] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[0_6px_24px_rgba(74,20,30,0.08)]"
          >
            <div className="flex items-start gap-3">
              <AlertCircle
                className="w-5 h-5 text-[#5C1A26] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div>
                <h2 className="font-serif text-base font-semibold text-[#4A141E]">
                  Connect your Supabase project to enable persistence
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-[#4A141E]/75">
                  Set <code className="px-1.5 py-0.5 rounded bg-[#F5F1E8] border border-[#5C1A26]/20 font-mono text-xs">VITE_SUPABASE_URL</code> and{' '}
                  <code className="px-1.5 py-0.5 rounded bg-[#F5F1E8] border border-[#5C1A26]/20 font-mono text-xs">VITE_SUPABASE_ANON_KEY</code>, then run the SQL schema in your Supabase SQL Editor.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsSetupOpen(true)}
              className="px-4 py-2.5 min-h-[40px] rounded-xl bg-[#5C1A26] text-xs font-medium text-[#FAF7F0] hover:bg-[#4A141E] transition-colors whitespace-nowrap shrink-0 self-start sm:self-center"
            >
              View SQL &amp; .env Setup
            </button>
          </div>
        )}

        {/* Strict Three-Color Error Banner */}
        {errorBanner && (
          <div
            role="alert"
            className="bg-[#FAF7F0] border-2 border-[#5C1A26] rounded-2xl p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-[0_6px_24px_rgba(74,20,30,0.1)]"
          >
            <div className="flex items-start gap-3">
              <AlertCircle
                className="w-5 h-5 text-[#5C1A26] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <p className="text-sm font-medium text-[#4A141E]">{errorBanner}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
              <button
                type="button"
                onClick={() => setIsSetupOpen(true)}
                className="px-3 py-1.5 min-h-[36px] rounded-lg border border-[#5C1A26]/30 text-xs font-medium text-[#5C1A26] hover:bg-[#F5F1E8] transition-colors whitespace-nowrap"
              >
                Check Schema
              </button>
              <button
                type="button"
                onClick={() => void loadTodos()}
                className="px-3 py-1.5 min-h-[36px] rounded-lg bg-[#5C1A26] text-xs font-medium text-[#FAF7F0] hover:bg-[#4A141E] transition-colors whitespace-nowrap"
              >
                Retry
              </button>
              <button
                type="button"
                onClick={() => setErrorBanner(null)}
                aria-label="Dismiss error"
                className="p-1.5 rounded-lg text-[#4A141E]/65 hover:text-[#4A141E] hover:bg-[#5C1A26]/10 transition-colors"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        <QuickAddBar
          availableCategories={availableCategories}
          disabled={!isSupabaseConfigured}
          onAdd={handleAddTodo}
        />

        <FilterToolbar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          priorityFilter={priorityFilter}
          onPriorityFilterChange={setPriorityFilter}
          categoryFilter={categoryFilter}
          onCategoryFilterChange={setCategoryFilter}
          categories={availableCategories}
          sortField={sortField}
          onSortFieldChange={handleSortFieldChange}
          sortDirection={sortDirection}
          onToggleSortDirection={() =>
            setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'))
          }
          completedCount={completedCount}
          onClearCompleted={handleClearCompleted}
        />

        {/* Task List Area */}
        <section aria-label="Task list" className="space-y-3">
          {isLoading ? (
            <div className="space-y-3" aria-busy="true" aria-label="Loading tasks">
              {[0, 1, 2].map((idx) => (
                <div
                  key={idx}
                  className="bg-[#FAF7F0] border border-[#5C1A26]/15 rounded-2xl p-5 animate-pulse"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-5 h-5 rounded-md bg-[#5C1A26]/15 shrink-0 mt-0.5" />
                    <div className="flex-1 space-y-3">
                      <div className="flex items-center justify-between gap-4">
                        <div className="h-4 w-2/3 rounded bg-[#5C1A26]/15" />
                        <div className="h-5 w-14 rounded-md bg-[#5C1A26]/15" />
                      </div>
                      <div className="h-3 w-1/2 rounded bg-[#5C1A26]/10" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : visibleTodos.length === 0 ? (
            <div className="bg-[#FAF7F0] border border-[#5C1A26]/20 rounded-2xl px-6 py-12 text-center shadow-[0_4px_18px_rgba(74,20,30,0.05)]">
              <CheckCircle2
                className="w-8 h-8 text-[#5C1A26]/45 mx-auto mb-3"
                aria-hidden="true"
              />
              {todos.length === 0 ? (
                <>
                  <h2 className="font-serif text-xl font-semibold text-[#4A141E]">
                    Your ledger is clear
                  </h2>
                  <p className="mt-1.5 text-sm text-[#4A141E]/70 max-w-md mx-auto">
                    {isSupabaseConfigured
                      ? 'Add your first task above to start organizing your day.'
                      : 'Connect your Supabase credentials and run the SQL schema to begin adding tasks.'}
                  </p>
                </>
              ) : (
                <>
                  <h2 className="font-serif text-xl font-semibold text-[#4A141E]">
                    No matching tasks
                  </h2>
                  <p className="mt-1.5 text-sm text-[#4A141E]/70 max-w-md mx-auto">
                    Adjust your search query or filters to see other tasks in your ledger.
                  </p>
                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="mt-4 inline-flex items-center justify-center px-4 py-2 min-h-[40px] rounded-xl bg-[#5C1A26] text-xs font-medium text-[#FAF7F0] hover:bg-[#4A141E] transition-colors"
                    >
                      Reset Filters
                    </button>
                  )}
                </>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {visibleTodos.map((todo) => (
                <TodoCard
                  key={todo.id}
                  todo={todo}
                  onToggleComplete={handleToggleComplete}
                  onEdit={setEditingTodo}
                  onDelete={handleDeleteTodo}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Undo Delete Toast */}
      {deletedUndoItem && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 left-5 sm:left-auto z-40 sm:w-auto max-w-md rounded-2xl bg-[#5C1A26] text-[#FAF7F0] border border-[#FAF7F0]/20 px-4 py-3 shadow-[0_14px_36px_rgba(74,20,30,0.3)] flex items-center justify-between gap-4"
        >
          <span className="text-sm truncate">
            Deleted <strong className="font-semibold">{deletedUndoItem.title}</strong>
          </span>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void handleUndoDelete()}
              disabled={isRestoringUndo}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FAF7F0] text-[#4A141E] text-xs font-semibold hover:bg-[#F5F1E8] transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isRestoringUndo ? 'Restoring...' : 'Undo'}</span>
            </button>
            <button
              type="button"
              onClick={() => setDeletedUndoItem(null)}
              aria-label="Dismiss undo notice"
              className="p-1 rounded-md text-[#FAF7F0]/75 hover:text-[#FAF7F0]"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      <TodoModal
        todo={editingTodo}
        availableCategories={availableCategories}
        onClose={() => setEditingTodo(null)}
        onSave={handleSaveEdit}
      />

      <SetupGuideModal
        isOpen={isSetupOpen}
        isConfigured={isSupabaseConfigured}
        onClose={() => setIsSetupOpen(false)}
      />
    </div>
  );
}
