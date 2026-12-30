import { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Trash2 } from 'lucide-react';
import {
  LANGUAGES,
  getLanguage,
  inspectMnemonic,
  type LanguageCode,
} from '../lib/crypto';
import { AddressPreview } from './AddressPreview';

export function VerifierView() {
  const [input, setInput] = useState('');
  const [language, setLanguage] = useState<LanguageCode>('en');
  const [passphrase, setPassphrase] = useState('');
  const [showPassphrase, setShowPassphrase] = useState(false);

  const inspection = useMemo(() => {
    if (!input.trim()) return null;
    return inspectMnemonic(input, language);
  }, [input, language]);

  const handleApplySuggestion = (position: number, replacement: string) => {
    const tokens = input.trim().split(/[\s\u3000,]+/).filter(Boolean);
    tokens[position - 1] = replacement;
    setInput(tokens.join(' '));
  };

  const detectedLangMismatch =
    inspection &&
    !inspection.checksumValid &&
    inspection.detectedLanguage &&
    inspection.detectedLanguage !== language &&
    !inspection.allWordsInList;

  return (
    <div className="space-y-8">
      <div className="max-w-2xl">
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 text-balance">
          Verify a recovery phrase
        </h1>
        <p className="mt-2 text-[15px] leading-relaxed text-slate-600 dark:text-slate-400">
          Paste or type any 12, 15, 18, 21, or 24-word BIP-39 phrase to validate every word, verify the SHA-256 checksum, inspect its raw entropy, and confirm derived addresses.
        </p>
      </div>

      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <label htmlFor="verifier-input" className="text-sm font-medium text-slate-700 dark:text-slate-300">
            Recovery phrase words
          </label>
          <div className="flex items-center gap-3">
            <select
              aria-label="Wordlist language"
              value={language}
              onChange={(e) => setLanguage(e.target.value as LanguageCode)}
              className="h-9 px-3 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-300 dark:focus:ring-slate-700"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.label}
                </option>
              ))}
            </select>
            {input && (
              <button
                type="button"
                onClick={() => {
                  setInput('');
                  setPassphrase('');
                }}
                className="inline-flex items-center gap-1.5 px-3 h-9 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear
              </button>
            )}
          </div>
        </div>

        <textarea
          id="verifier-input"
          rows={4}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Enter your recovery phrase separated by spaces..."
          className="w-full p-4 font-mono text-sm leading-relaxed rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-300 dark:focus:ring-slate-700 resize-y"
        />

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>
            Checks run locally in memory · Nothing is stored or transmitted
          </span>
          <span className="font-mono tabular-nums">
            {inspection ? `${inspection.rawCount} words entered` : '0 words entered'}
          </span>
        </div>
      </div>

      {!inspection && (
        <div className="border-t border-slate-200 dark:border-slate-800 pt-8 text-sm text-slate-500 dark:text-slate-400">
          Enter a phrase above to see word-by-word wordlist membership, 11-bit binary indices, checksum validation, and derived wallet addresses.
        </div>
      )}

      {inspection && (
        <div className="space-y-8 border-t border-slate-200 dark:border-slate-800 pt-8">
          {/* Status summary line */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              {inspection.checksumValid ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              )}
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  {inspection.checksumValid
                    ? 'Valid BIP-39 recovery phrase'
                    : !inspection.expectedCountValid
                      ? `Unexpected word count (${inspection.rawCount})`
                      : !inspection.allWordsInList
                        ? 'One or more words are not in the selected wordlist'
                        : 'Checksum mismatch'}
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                  {inspection.checksumValid
                    ? `${inspection.rawCount} words · ${inspection.entropyBits}-bit entropy · ${getLanguage(language).label} wordlist · Checksum ${inspection.checksumBits} verified`
                    : !inspection.expectedCountValid
                      ? 'Standard BIP-39 phrases contain exactly 12, 15, 18, 21, or 24 words.'
                      : !inspection.allWordsInList
                        ? 'Check spelling below or click a suggested correction from the wordlist.'
                        : `Embedded checksum is ${inspection.checksumBits}, expected ${inspection.expectedChecksumBits}. One or more words may be swapped or misread.`}
                </p>
              </div>
            </div>

            {detectedLangMismatch && inspection.detectedLanguage && (
              <button
                type="button"
                onClick={() => setLanguage(inspection.detectedLanguage!)}
                className="self-start sm:self-center px-3.5 py-2 text-xs font-medium text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg whitespace-nowrap shrink-0 transition-colors"
              >
                Switch to {getLanguage(inspection.detectedLanguage).label}
              </button>
            )}
          </div>

          {/* Word-by-word breakdown */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Wordlist and 11-bit index breakdown
            </h3>

            {/* Mobile / cover screen stacked rows */}
            <div className="md:hidden divide-y divide-slate-100 dark:divide-slate-800/70 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 overflow-hidden">
              {inspection.words.map((item) => (
                <div
                  key={`m-${item.position}-${item.word}`}
                  className={`px-4 py-3 space-y-1.5 ${
                    item.valid ? '' : 'bg-red-50/70 dark:bg-red-950/25'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-baseline gap-2.5 min-w-0">
                      <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums w-5 shrink-0">
                        {String(item.position).padStart(2, '0')}
                      </span>
                      <span className="font-mono text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {item.word}
                      </span>
                    </div>
                    <span
                      className={`text-xs font-medium shrink-0 ${
                        item.valid
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-red-700 dark:text-red-400'
                      }`}
                    >
                      {item.valid ? `#${item.index}` : 'Not found'}
                    </span>
                  </div>

                  {item.valid ? (
                    <div className="pl-7 font-mono text-[11px] text-slate-500 dark:text-slate-400 tracking-wider tabular-nums">
                      {item.bits11}
                    </div>
                  ) : (
                    item.suggestions.length > 0 && (
                      <div className="pl-7 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span>Suggestions:</span>
                        {item.suggestions.map((sug) => (
                          <button
                            key={sug}
                            type="button"
                            onClick={() => handleApplySuggestion(item.position, sug)}
                            className="font-mono px-2.5 py-1 min-h-[34px] rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                          >
                            {sug}
                          </button>
                        ))}
                      </div>
                    )
                  )}
                </div>
              ))}
            </div>

            {/* Unfolded / desktop table */}
            <div className="hidden md:block overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                    <th className="px-4 py-2.5 w-14">Pos</th>
                    <th className="px-4 py-2.5">Word</th>
                    <th className="px-4 py-2.5">Status</th>
                    <th className="px-4 py-2.5 text-right">Index</th>
                    <th className="px-4 py-2.5 text-right">11-bit value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                  {inspection.words.map((item) => (
                    <tr
                      key={`${item.position}-${item.word}`}
                      className={item.valid ? 'hover:bg-slate-50/70 dark:hover:bg-slate-800/40' : 'bg-red-50/60 dark:bg-red-950/20'}
                    >
                      <td className="px-4 py-2.5 font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        {String(item.position).padStart(2, '0')}
                      </td>
                      <td className="px-4 py-2.5 font-mono text-sm font-medium text-slate-900 dark:text-slate-100">
                        {item.word}
                      </td>
                      <td className="px-4 py-2.5 text-xs">
                        {item.valid ? (
                          <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                            In wordlist
                          </span>
                        ) : (
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="text-red-700 dark:text-red-400 font-medium">
                              Not found
                            </span>
                            {item.suggestions.length > 0 && (
                              <span className="text-slate-500 dark:text-slate-400">
                                Did you mean:{' '}
                                {item.suggestions.map((sug, i) => (
                                  <span key={sug}>
                                    <button
                                      type="button"
                                      onClick={() => handleApplySuggestion(item.position, sug)}
                                      className="font-mono underline underline-offset-2 text-slate-900 dark:text-slate-100 hover:text-slate-600 dark:hover:text-slate-300"
                                    >
                                      {sug}
                                    </button>
                                    {i < item.suggestions.length - 1 ? ', ' : ''}
                                  </span>
                                ))}
                              </span>
                            )}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-2.5 font-mono text-xs text-right text-slate-600 dark:text-slate-300 tabular-nums">
                        {item.valid ? item.index : '—'}
                      </td>
                      <td className="px-4 py-2.5 font-mono text-xs text-right text-slate-600 dark:text-slate-300 tabular-nums tracking-wider">
                        {item.bits11}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {inspection.entropyHex && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              <div>
                <h3 className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                  Extracted entropy ({inspection.entropyBits} bits)
                </h3>
                <div className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 font-mono text-xs text-slate-900 dark:text-slate-100 break-all leading-relaxed">
                  {inspection.entropyHex}
                </div>
              </div>
              <div>
                <h3 className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                  Checksum comparison (SHA-256 prefix)
                </h3>
                <div className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 font-mono text-xs space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 dark:text-slate-400 font-sans">Embedded</span>
                    <span className="text-slate-900 dark:text-slate-100 tracking-widest">
                      {inspection.checksumBits}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 dark:text-slate-400 font-sans">Computed</span>
                    <span
                      className={`tracking-widest ${
                        inspection.checksumValid
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-red-700 dark:text-red-400'
                      }`}
                    >
                      {inspection.expectedChecksumBits}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {inspection.checksumValid && (
            <div className="space-y-6 pt-4 border-t border-slate-200 dark:border-slate-800">
              <div className="max-w-md space-y-2">
                <label htmlFor="verifier-passphrase" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Optional BIP-39 passphrase
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="verifier-passphrase"
                    type={showPassphrase ? 'text' : 'password'}
                    autoComplete="off"
                    value={passphrase}
                    onChange={(e) => setPassphrase(e.target.value)}
                    placeholder="Leave blank if none"
                    className="flex-1 h-10 px-3.5 text-sm font-mono rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-300 dark:focus:ring-slate-700"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassphrase((p) => !p)}
                    className="h-10 px-3.5 text-xs font-medium text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
                  >
                    {showPassphrase ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>

              <AddressPreview
                mnemonic={inspection.normalizedMnemonic}
                passphrase={passphrase}
                hidden={false}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
