import { useMemo, useState } from 'react';
import { ArrowRight, Delete, RotateCcw } from 'lucide-react';
import {
  LANGUAGES,
  WORD_COUNT_OPTIONS,
  generatePhraseFromManualEvents,
  type GeneratedWalletPhrase,
  type LanguageCode,
  type WordCount,
} from '../lib/crypto';

type EntropyMode = 'dice' | 'coins' | 'hex';

const BITS_PER_SYMBOL: Record<EntropyMode, number> = {
  dice: Math.log2(6),
  coins: 1,
  hex: 4,
};

interface EntropyViewProps {
  onUsePhrase: (phrase: GeneratedWalletPhrase) => void;
}

export function EntropyView({ onUsePhrase }: EntropyViewProps) {
  const [mode, setMode] = useState<EntropyMode>('dice');
  const [wordCount, setWordCount] = useState<WordCount>(12);
  const [language, setLanguage] = useState<LanguageCode>('en');
  const [events, setEvents] = useState<string>('');

  const targetBits = WORD_COUNT_OPTIONS.find((opt) => opt.count === wordCount)?.entropyBits ?? 128;
  const currentBits = events.length * BITS_PER_SYMBOL[mode];
  const progress = Math.min(100, (currentBits / targetBits) * 100);
  const minEventsNeeded = Math.ceil(targetBits / BITS_PER_SYMBOL[mode]);
  const hasEnough = currentBits >= targetBits;

  const previewPhrase = useMemo(() => {
    if (!events.length) return null;
    return generatePhraseFromManualEvents(`${mode}:${events}`, wordCount, language);
  }, [events, mode, wordCount, language]);

  const handleModeChange = (next: EntropyMode) => {
    if (next === mode) return;
    setMode(next);
    setEvents('');
  };

  const appendEvent = (symbol: string) => {
    setEvents((prev) => prev + symbol);
  };

  const handleBackspace = () => {
    setEvents((prev) => prev.slice(0, -1));
  };

  return (
    <div className="space-y-8">
      <div className="max-w-2xl">
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 text-balance">
          Manual entropy mixer
        </h1>
        <p className="mt-2 text-[15px] leading-relaxed text-slate-600 dark:text-slate-400">
          Generate your seed phrase from real-world randomness—physical dice rolls, coin flips, or hexadecimal digits. Input is hashed with SHA-256 locally to remove bias before mapping to BIP-39 words.
        </p>
      </div>

      {/* Controls row */}
      <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-3 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div className="grid grid-cols-3 sm:flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800/80 rounded-xl">
          {([
            { id: 'dice', label: 'Dice (1–6)' },
            { id: 'coins', label: 'Coins (H/T)' },
            { id: 'hex', label: 'Hex (0–F)' },
          ] as { id: EntropyMode; label: string }[]).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleModeChange(item.id)}
              className={`min-h-[40px] px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors ${
                mode === item.id
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 sm:flex items-center gap-2.5">
          <select
            aria-label="Word count"
            value={wordCount}
            onChange={(e) => setWordCount(Number(e.target.value) as WordCount)}
            className="h-11 md:h-9 px-3 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-300 dark:focus:ring-slate-700"
          >
            {WORD_COUNT_OPTIONS.map((opt) => (
              <option key={opt.count} value={opt.count}>
                {opt.count} words ({opt.entropyBits}b)
              </option>
            ))}
          </select>

          <select
            aria-label="Wordlist language"
            value={language}
            onChange={(e) => setLanguage(e.target.value as LanguageCode)}
            className="h-11 md:h-9 px-3 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-300 dark:focus:ring-slate-700"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Dual-pane layout: keypad left, live derivation right (snaps across Z Fold crease) */}
      <div className="fold-split-container grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        <div className="space-y-5">
          <div className="space-y-2">
            <div className="flex items-baseline justify-between gap-4">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Collected entropy
              </span>
              <span className="font-mono text-sm tabular-nums text-slate-900 dark:text-slate-100">
                {Math.floor(currentBits)} / {targetBits} bits
              </span>
            </div>
            <div className="h-2.5 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-150 ${
                  hasEnough ? 'bg-emerald-600 dark:bg-emerald-500' : 'bg-slate-900 dark:bg-slate-200'
                }`}
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="flex items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
              <span>
                {hasEnough
                  ? 'Target entropy reached.'
                  : `Need ~${Math.max(0, minEventsNeeded - events.length)} more ${
                      mode === 'dice' ? 'rolls' : mode === 'coins' ? 'flips' : 'hex chars'
                    }.`}
              </span>
              <span className="font-mono tabular-nums shrink-0">{events.length} inputs</span>
            </div>
          </div>

          {mode === 'dice' && (
            <div className="grid grid-cols-3 gap-2.5">
              {['1', '2', '3', '4', '5', '6'].map((die) => (
                <button
                  key={die}
                  type="button"
                  onClick={() => appendEvent(die)}
                  className="h-16 font-mono text-xl font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-[0.97] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
                >
                  {die}
                </button>
              ))}
            </div>
          )}

          {mode === 'coins' && (
            <div className="grid grid-cols-2 gap-3">
              {[
                { val: 'H', label: 'Heads (H)' },
                { val: 'T', label: 'Tails (T)' },
              ].map((coin) => (
                <button
                  key={coin.val}
                  type="button"
                  onClick={() => appendEvent(coin.val)}
                  className="h-20 font-mono text-base font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-[0.97] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
                >
                  {coin.label}
                </button>
              ))}
            </div>
          )}

          {mode === 'hex' && (
            <div className="grid grid-cols-4 gap-2">
              {'0123456789ABCDEF'.split('').map((ch) => (
                <button
                  key={ch}
                  type="button"
                  onClick={() => appendEvent(ch)}
                  className="h-12 font-mono text-base font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-[0.97] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
                >
                  {ch}
                </button>
              ))}
            </div>
          )}

          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleBackspace}
              disabled={!events.length}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-4 text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <Delete className="w-4 h-4" />
              Undo last
            </button>
            <button
              type="button"
              onClick={() => setEvents('')}
              disabled={!events.length}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-4 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>
        </div>

        {/* Right column: raw input & derived output */}
        <div className="space-y-5">
          <div>
            <label htmlFor="raw-entropy-seq" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Sequence ({mode === 'dice' ? 'digits 1–6' : mode === 'coins' ? 'H or T' : 'hex 0–F'})
            </label>
            <textarea
              id="raw-entropy-seq"
              rows={3}
              autoComplete="off"
              spellCheck={false}
              value={events}
              onChange={(e) => {
                const raw = e.target.value.toUpperCase();
                const filtered =
                  mode === 'dice'
                    ? raw.replace(/[^1-6]/g, '')
                    : mode === 'coins'
                      ? raw.replace(/[^HT]/g, '')
                      : raw.replace(/[^0-9A-F]/g, '');
                setEvents(filtered);
              }}
              placeholder={
                mode === 'dice'
                  ? 'Tap die buttons or type 1–6...'
                  : mode === 'coins'
                    ? 'Tap H/T buttons or type...'
                    : 'Tap hex buttons or type 0–F...'
              }
              className="w-full p-3.5 font-mono text-sm tracking-wider rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-300 dark:focus:ring-slate-700 break-all"
            />
          </div>

          <div className="border-t border-slate-200 dark:border-slate-800 pt-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  SHA-256 derived phrase
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Updates live as you add physical randomness.
                </p>
              </div>
              {previewPhrase && (
                <button
                  type="button"
                  disabled={!hasEnough}
                  onClick={() => onUsePhrase(previewPhrase)}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-4 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white rounded-xl disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0 transition-colors"
                >
                  Open in Generator
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>

            {previewPhrase ? (
              <div className="space-y-3">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2.5 p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 font-mono text-sm">
                  {previewPhrase.words.map((word, idx) => (
                    <div key={`${idx}-${word}`} className="flex items-baseline gap-2 min-w-0">
                      <span className="text-xs text-slate-400 dark:text-slate-500 tabular-nums w-5 shrink-0">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="text-slate-900 dark:text-slate-100 truncate">{word}</span>
                    </div>
                  ))}
                </div>
                {!hasEnough && (
                  <p className="text-xs text-amber-700 dark:text-amber-400">
                    Do not use this phrase for real funds yet—it has less than {targetBits} bits of entropy so far.
                  </p>
                )}
              </div>
            ) : (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Record at least one roll, flip, or hex character to preview how SHA-256 maps your sequence to a valid BIP-39 phrase.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
