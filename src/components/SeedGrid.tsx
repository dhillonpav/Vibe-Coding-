import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface SeedGridProps {
  words: string[];
  wordIndexes: number[];
  hidden: boolean;
  showIndexes: boolean;
  onCopyWord?: (word: string) => void;
}

export function SeedGrid({ words, wordIndexes, hidden, showIndexes }: SeedGridProps) {
  const [peekIndex, setPeekIndex] = useState<number | null>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  // Even column counts ensure the vertical hinge crease on foldables falls between columns, never through a word
  const columnsClass =
    words.length === 15
      ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5'
      : words.length === 18
        ? 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6'
        : 'grid-cols-2 md:grid-cols-4';

  const handleCopySingle = async (word: string, idx: number, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(word);
      setCopiedIndex(idx);
      window.setTimeout(() => {
        setCopiedIndex((curr) => (curr === idx ? null : curr));
      }, 1400);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  const handleTileTap = (idx: number) => {
    if (!hidden) return;
    setPeekIndex((curr) => (curr === idx ? null : idx));
  };

  return (
    <div
      className={`fold-seed-grid grid ${columnsClass} gap-px bg-slate-200 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden`}
    >
      {words.map((word, idx) => {
        const isRevealed = !hidden || peekIndex === idx;
        const isCopied = copiedIndex === idx;

        return (
          <div
            key={`${idx}-${word}`}
            role={hidden ? 'button' : undefined}
            tabIndex={hidden ? 0 : undefined}
            aria-label={hidden ? `Word ${idx + 1}. Tap to ${isRevealed ? 'hide' : 'peek'}.` : undefined}
            onClick={() => handleTileTap(idx)}
            onKeyDown={(e) => {
              if (hidden && (e.key === 'Enter' || e.key === ' ')) {
                e.preventDefault();
                handleTileTap(idx);
              }
            }}
            onMouseEnter={() => hidden && setPeekIndex(idx)}
            onMouseLeave={() => hidden && setPeekIndex((curr) => (curr === idx ? null : curr))}
            className={`group relative bg-white dark:bg-slate-900 px-3.5 sm:px-4 py-3.5 flex items-center justify-between gap-2 min-h-[58px] transition-colors hover:bg-slate-50/90 dark:hover:bg-slate-800/60 active:bg-slate-100 dark:active:bg-slate-800/80 ${
              hidden ? 'cursor-pointer select-none' : ''
            }`}
          >
            <div className="flex items-baseline gap-2.5 min-w-0 flex-1">
              <span className="font-mono text-xs text-slate-400 dark:text-slate-500 tabular-nums w-5 shrink-0 select-none">
                {String(idx + 1).padStart(2, '0')}
              </span>
              <span
                className={`font-mono text-[15px] font-medium text-slate-900 dark:text-slate-100 truncate transition-[filter] duration-150 ${
                  isRevealed ? '' : 'seed-blur'
                }`}
              >
                {word}
              </span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {showIndexes && (
                <span
                  className={`font-mono text-[11px] text-slate-400 dark:text-slate-500 tabular-nums transition-[filter] duration-150 ${
                    isRevealed ? '' : 'seed-blur'
                  }`}
                  title="BIP-39 wordlist index (0–2047)"
                >
                  #{String(wordIndexes[idx]).padStart(4, '0')}
                </span>
              )}
              {!hidden && (
                <button
                  type="button"
                  onClick={(e) => handleCopySingle(word, idx, e)}
                  aria-label={`Copy word ${idx + 1}`}
                  className="min-w-[36px] min-h-[36px] -mr-1.5 flex items-center justify-center text-slate-400 hover:text-slate-800 dark:text-slate-500 dark:hover:text-slate-200 md:opacity-0 md:group-hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 rounded-lg transition-opacity"
                >
                  {isCopied ? (
                    <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
