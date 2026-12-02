import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import {
  DEFAULT_CATEGORIES,
  PRIORITIES,
  type Priority,
  type Todo,
  type TodoUpdateInput,
} from '../types/todo';
import { toDateInputValue } from '../utils/dateUtils';

interface TodoModalProps {
  todo: Todo | null;
  availableCategories: string[];
  onClose: () => void;
  onSave: (id: string, updates: TodoUpdateInput) => Promise<boolean>;
}

export function TodoModal({
  todo,
  availableCategories,
  onClose,
  onSave,
}: TodoModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>('Medium');
  const [category, setCategory] = useState('Personal');
  const [customCategory, setCustomCategory] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [isCompleted, setIsCompleted] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [validationError, setValidationError] = useState('');

  const mergedCategories = Array.from(
    new Set([...DEFAULT_CATEGORIES, ...availableCategories])
  );

  useEffect(() => {
    if (!todo) return;
    setTitle(todo.title);
    setDescription(todo.description ?? '');
    setPriority(todo.priority);
    if (mergedCategories.includes(todo.category)) {
      setCategory(todo.category);
      setCustomCategory('');
    } else {
      setCategory('__custom__');
      setCustomCategory(todo.category);
    }
    setDueDate(toDateInputValue(todo.due_date));
    setIsCompleted(todo.is_completed);
    setValidationError('');
  }, [todo]);

  useEffect(() => {
    if (!todo) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [todo, onClose]);

  if (!todo) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!todo) return;

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setValidationError('Task title cannot be empty.');
      return;
    }

    const resolvedCategory =
      category === '__custom__'
        ? customCategory.trim() || 'Personal'
        : category;

    setIsSaving(true);
    setValidationError('');
    try {
      const ok = await onSave(todo.id, {
        title: trimmedTitle,
        description: description.trim() || null,
        priority,
        category: resolvedCategory,
        due_date: dueDate || null,
        is_completed: isCompleted,
      });
      if (ok) onClose();
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#4A141E]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg rounded-2xl bg-[#FAF7F0] border border-[#5C1A26]/25 shadow-[0_24px_60px_rgba(74,20,30,0.25)] overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#5C1A26]/12">
          <h2
            id="edit-modal-title"
            className="font-serif text-xl font-semibold text-[#4A141E]"
          >
            Edit Task
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 -mr-2 rounded-lg text-[#4A141E]/65 hover:text-[#4A141E] hover:bg-[#5C1A26]/10 transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {validationError && (
            <div className="p-3 rounded-xl border border-[#5C1A26] bg-[#F5F1E8] text-xs font-medium text-[#4A141E]">
              {validationError}
            </div>
          )}

          <div>
            <label
              htmlFor="edit-title"
              className="block text-xs font-medium text-[#4A141E]/80 mb-1.5"
            >
              Title
            </label>
            <input
              id="edit-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              autoFocus
              className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#F5F1E8] border border-[#5C1A26]/20 text-sm text-[#4A141E] focus:outline-none focus:border-[#5C1A26] focus:ring-2 focus:ring-[#5C1A26]/15"
            />
          </div>

          <div>
            <label
              htmlFor="edit-description"
              className="block text-xs font-medium text-[#4A141E]/80 mb-1.5"
            >
              Description / Notes
            </label>
            <textarea
              id="edit-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add notes or context..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F1E8] border border-[#5C1A26]/20 text-sm text-[#4A141E] placeholder:text-[#4A141E]/40 focus:outline-none focus:border-[#5C1A26] focus:ring-2 focus:ring-[#5C1A26]/15 resize-y"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <span className="block text-xs font-medium text-[#4A141E]/80 mb-1.5">
                Priority
              </span>
              <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#F5F1E8] border border-[#5C1A26]/15">
                {PRIORITIES.map((p) => {
                  const active = priority === p;
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPriority(p)}
                      className={`py-2 rounded-lg text-xs font-medium transition-colors ${
                        active
                          ? 'bg-[#5C1A26] text-[#FAF7F0]'
                          : 'text-[#4A141E]/75 hover:text-[#4A141E]'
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
                htmlFor="edit-due-date"
                className="block text-xs font-medium text-[#4A141E]/80 mb-1.5"
              >
                Due Date
              </label>
              <input
                id="edit-due-date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#F5F1E8] border border-[#5C1A26]/20 text-sm text-[#4A141E] focus:outline-none focus:border-[#5C1A26]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
            <div>
              <label
                htmlFor="edit-category"
                className="block text-xs font-medium text-[#4A141E]/80 mb-1.5"
              >
                Category
              </label>
              <select
                id="edit-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#F5F1E8] border border-[#5C1A26]/20 text-sm text-[#4A141E] focus:outline-none focus:border-[#5C1A26]"
              >
                {mergedCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
                <option value="__custom__">Custom...</option>
              </select>
            </div>

            {category === '__custom__' ? (
              <div>
                <label
                  htmlFor="edit-custom-category"
                  className="block text-xs font-medium text-[#4A141E]/80 mb-1.5"
                >
                  Custom Category Name
                </label>
                <input
                  id="edit-custom-category"
                  type="text"
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  placeholder="e.g., Reading"
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#F5F1E8] border border-[#5C1A26]/20 text-sm text-[#4A141E] focus:outline-none focus:border-[#5C1A26]"
                />
              </div>
            ) : (
              <label className="inline-flex items-center gap-2.5 min-h-[42px] px-3.5 py-2 rounded-xl bg-[#F5F1E8] border border-[#5C1A26]/15 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={isCompleted}
                  onChange={(e) => setIsCompleted(e.target.checked)}
                  className="w-4 h-4 accent-[#5C1A26] rounded"
                />
                <span className="text-sm font-medium text-[#4A141E]">
                  Mark as completed
                </span>
              </label>
            )}
          </div>

          {category === '__custom__' && (
            <label className="inline-flex items-center gap-2.5 min-h-[40px] px-3.5 py-2 rounded-xl bg-[#F5F1E8] border border-[#5C1A26]/15 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={isCompleted}
                onChange={(e) => setIsCompleted(e.target.checked)}
                className="w-4 h-4 accent-[#5C1A26] rounded"
              />
              <span className="text-sm font-medium text-[#4A141E]">
                Mark as completed
              </span>
            </label>
          )}

          <div className="pt-4 border-t border-[#5C1A26]/12 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="px-4 py-2.5 min-h-[42px] rounded-xl border border-[#5C1A26]/25 text-sm font-medium text-[#4A141E] hover:bg-[#F5F1E8] transition-colors whitespace-nowrap"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-5 py-2.5 min-h-[42px] rounded-xl bg-[#5C1A26] text-sm font-medium text-[#FAF7F0] hover:bg-[#4A141E] transition-colors whitespace-nowrap disabled:opacity-50"
            >
              {isSaving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
