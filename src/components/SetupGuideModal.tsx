import { useEffect, useState } from 'react';
import { Check, Copy, X } from 'lucide-react';
import { ENV_SNIPPET, TODOS_SCHEMA_SQL } from '../constants/schemaSql';

interface SetupGuideModalProps {
  isOpen: boolean;
  isConfigured: boolean;
  onClose: () => void;
}

export function SetupGuideModal({
  isOpen,
  isConfigured,
  onClose,
}: SetupGuideModalProps) {
  const [copiedTarget, setCopiedTarget] = useState<'sql' | 'env' | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  async function handleCopy(text: string, target: 'sql' | 'env') {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedTarget(target);
      window.setTimeout(() => setCopiedTarget(null), 2000);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#4A141E]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="setup-guide-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl max-h-[88vh] flex flex-col rounded-2xl bg-[#FAF7F0] border border-[#5C1A26]/25 shadow-[0_24px_60px_rgba(74,20,30,0.25)] overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#5C1A26]/12 shrink-0">
          <div>
            <h2
              id="setup-guide-title"
              className="font-serif text-xl font-semibold text-[#4A141E]"
            >
              Supabase Setup & SQL Schema
            </h2>
            <p className="text-xs text-[#4A141E]/70 mt-0.5">
              {isConfigured
                ? 'Environment variables detected. Ensure the table and RLS policies below are applied.'
                : 'Configure your Supabase project keys and run the schema below to persist tasks.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close setup guide"
            className="p-2 -mr-2 rounded-lg text-[#4A141E]/65 hover:text-[#4A141E] hover:bg-[#5C1A26]/10 transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6 text-sm text-[#4A141E]">
          {/* Step 1: Environment Variables */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-serif text-base font-semibold text-[#4A141E]">
                1. Environment Variables (.env)
              </h3>
              <button
                type="button"
                onClick={() => handleCopy(ENV_SNIPPET, 'env')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#5C1A26]/25 bg-[#F5F1E8] text-xs font-medium text-[#5C1A26] hover:bg-[#5C1A26] hover:text-[#FAF7F0] transition-colors whitespace-nowrap"
              >
                {copiedTarget === 'env' ? (
                  <>
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copy .env</span>
                  </>
                )}
              </button>
            </div>
            <p className="text-xs text-[#4A141E]/75 leading-relaxed">
              Add your Project URL and Anon Key from Supabase Dashboard → Project Settings → API to your local <code className="px-1.5 py-0.5 rounded bg-[#F5F1E8] border border-[#5C1A26]/15 font-mono text-[11px]">.env</code> file (or AI Studio Secrets), then restart the dev server.
            </p>
            <pre className="p-3.5 rounded-xl bg-[#F5F1E8] border border-[#5C1A26]/20 text-xs font-mono text-[#4A141E] overflow-x-auto leading-relaxed">
              {ENV_SNIPPET}
            </pre>
          </section>

          {/* Step 2: SQL Schema & RLS */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-serif text-base font-semibold text-[#4A141E]">
                2. Table Schema & Row Level Security (RLS)
              </h3>
              <button
                type="button"
                onClick={() => handleCopy(TODOS_SCHEMA_SQL, 'sql')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#5C1A26]/25 bg-[#F5F1E8] text-xs font-medium text-[#5C1A26] hover:bg-[#5C1A26] hover:text-[#FAF7F0] transition-colors whitespace-nowrap"
              >
                {copiedTarget === 'sql' ? (
                  <>
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copied SQL</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copy SQL</span>
                  </>
                )}
              </button>
            </div>
            <p className="text-xs text-[#4A141E]/75 leading-relaxed">
              Run this script inside your Supabase Dashboard → SQL Editor to create the <code className="px-1.5 py-0.5 rounded bg-[#F5F1E8] border border-[#5C1A26]/15 font-mono text-[11px]">todos</code> table, indexes, and public RLS policies.
            </p>
            <pre className="p-4 rounded-xl bg-[#F5F1E8] border border-[#5C1A26]/20 text-xs font-mono text-[#4A141E] overflow-x-auto leading-relaxed">
              {TODOS_SCHEMA_SQL}
            </pre>
          </section>
        </div>

        <div className="px-6 py-4 border-t border-[#5C1A26]/12 flex justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 min-h-[40px] rounded-xl bg-[#5C1A26] text-sm font-medium text-[#FAF7F0] hover:bg-[#4A141E] transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
