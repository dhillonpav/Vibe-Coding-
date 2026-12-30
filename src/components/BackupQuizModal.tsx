import { useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw, X } from 'lucide-react';

interface BackupQuizModalProps {
  words: string[];
  onClose: () => void;
  onVerified: () => void;
}

function pickRandomPositions(total: number, count: number): number[] {
  const pool = Array.from({ length: total }, (_, i) => i);
  const bytes = new Uint32Array(total);
  crypto.getRandomValues(bytes);
  for (let i = total - 1; i > 0; i--) {
    const j = bytes[i] % (i + 1);
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count).sort((a, b) => a - b);
}

export function BackupQuizModal({ words, onClose, onVerified }: BackupQuizModalProps) {
  const [seedTick, setSeedTick] = useState(0);
  const positions = useMemo(() => {
    void seedTick;
    return pickRandomPositions(words.length, Math.min(3, words.length));
  }, [words.length, seedTick]);

  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const allCorrect = positions.every(
    (pos) => (answers[pos] ?? '').trim().toLowerCase() === words[pos].toLowerCase()
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (allCorrect) {
      onVerified();
    }
  };

  const handleReset = () => {
    setAnswers({});
    setSubmitted(false);
    setSeedTick((t) => t + 1);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 dark:bg-slate-950/70 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="backup-quiz-title"
    >
      <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl p-6">
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <h2 id="backup-quiz-title" className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              Confirm your backup
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Enter the three words from your written recovery phrase to make sure they match.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close verification dialog"
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {positions.map((pos) => {
            const value = answers[pos] ?? '';
            const isMatch = value.trim().toLowerCase() === words[pos].toLowerCase();
            const showError = submitted && !isMatch;
            const showOk = submitted && isMatch;

            return (
              <div key={pos}>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor={`quiz-word-${pos}`}
                    className="text-sm font-medium text-slate-700 dark:text-slate-300"
                  >
                    Word #{pos + 1}
                  </label>
                  {showError && (
                    <span className="text-xs font-medium text-red-600 dark:text-red-400">
                      Does not match
                    </span>
                  )}
                  {showOk && (
                    <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                      Matched
                    </span>
                  )}
                </div>
                <input
                  id={`quiz-word-${pos}`}
                  type="text"
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  value={value}
                  onChange={(e) => {
                    setAnswers((prev) => ({ ...prev, [pos]: e.target.value }));
                    if (submitted) setSubmitted(false);
                  }}
                  placeholder={`Type word ${pos + 1}`}
                  className={`w-full px-3.5 py-2.5 font-mono text-sm rounded-lg border bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 transition-colors ${
                    showError
                      ? 'border-red-400 dark:border-red-500/70 focus:ring-red-200 dark:focus:ring-red-900/40'
                      : showOk
                        ? 'border-emerald-500 dark:border-emerald-500/70 focus:ring-emerald-200 dark:focus:ring-emerald-900/40'
                        : 'border-slate-200 dark:border-slate-800 focus:ring-slate-300 dark:focus:ring-slate-700'
                  }`}
                />
              </div>
            );
          })}

          {submitted && allCorrect && (
            <div className="flex items-center gap-2 text-sm text-emerald-700 dark:text-emerald-400 pt-1">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>All three words match your current recovery phrase.</span>
            </div>
          )}

          <div className="flex items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 whitespace-nowrap shrink-0 rounded-lg transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              New words
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg whitespace-nowrap shrink-0 transition-colors"
              >
                {submitted && allCorrect ? 'Done' : 'Cancel'}
              </button>
              {!(submitted && allCorrect) && (
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white rounded-lg whitespace-nowrap shrink-0 transition-colors"
                >
                  Check words
                </button>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
