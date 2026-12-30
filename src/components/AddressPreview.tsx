import { useEffect, useState } from 'react';
import { Check, Copy, Eye, EyeOff } from 'lucide-react';
import { deriveWalletPreview, type DerivationResult } from '../lib/crypto';

interface AddressPreviewProps {
  mnemonic: string;
  passphrase: string;
  hidden: boolean;
}

export function AddressPreview({ mnemonic, passphrase, hidden }: AddressPreviewProps) {
  const [accountIndex, setAccountIndex] = useState(0);
  const [result, setResult] = useState<DerivationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [showSeedHex, setShowSeedHex] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    deriveWalletPreview(mnemonic, passphrase, accountIndex)
      .then((res) => {
        if (active) {
          setResult(res);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Could not derive addresses.');
          setResult(null);
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [mnemonic, passphrase, accountIndex]);

  const handleCopy = async (value: string, id: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(id);
      window.setTimeout(() => {
        setCopiedKey((curr) => (curr === id ? null : curr));
      }, 1500);
    } catch {
      // Clipboard may be blocked
    }
  };

  return (
    <section className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Derived receive addresses
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Previewed locally via BIP-32, BIP-44, BIP-84, and SLIP-0010 from this phrase
            {passphrase ? ' and passphrase' : ''}.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <label htmlFor="account-index-select" className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
            Account index
          </label>
          <select
            id="account-index-select"
            value={accountIndex}
            onChange={(e) => setAccountIndex(Number(e.target.value))}
            className="h-11 md:h-9 px-3 text-sm font-mono tabular-nums rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-300 dark:focus:ring-slate-700"
          >
            {[0, 1, 2, 3, 4].map((idx) => (
              <option key={idx} value={idx}>
                {idx}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="text-sm text-red-700 dark:text-red-400 py-2">
          {error}
        </div>
      )}

      {/* Mobile / Z Fold cover screen stacked cards */}
      <div className="md:hidden divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 overflow-hidden">
        {loading && !result ? (
          [0, 1, 2].map((row) => (
            <div key={row} className="p-4 space-y-2.5">
              <div className="h-4 w-28 bg-slate-100 dark:bg-slate-800 rounded animate-pulse" />
              <div className="h-4 w-full bg-slate-100 dark:bg-slate-800 rounded animate-pulse" />
            </div>
          ))
        ) : (
          result?.addresses.map((entry) => (
            <div key={entry.chain} className="p-4 space-y-2.5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {entry.chain}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {entry.standard} · <span className="font-mono tabular-nums">{entry.path}</span>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={hidden}
                  onClick={() => handleCopy(entry.address, entry.chain)}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3 text-xs font-medium text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg whitespace-nowrap shrink-0 transition-colors"
                >
                  {copiedKey === entry.chain ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copy
                    </>
                  )}
                </button>
              </div>
              <div className="font-mono text-xs leading-relaxed text-slate-900 dark:text-slate-100 break-all bg-slate-50 dark:bg-slate-950/60 p-3 rounded-lg">
                <span className={hidden ? 'seed-blur' : ''}>{entry.address}</span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Unfolded Z Fold / Tablet / Desktop table */}
      <div className="hidden md:block overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
              <th className="px-4 py-3 whitespace-nowrap">Network</th>
              <th className="px-4 py-3 whitespace-nowrap">Derivation path</th>
              <th className="px-4 py-3 whitespace-nowrap">Address</th>
              <th className="px-4 py-3 text-right whitespace-nowrap w-24">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
            {loading && !result ? (
              [0, 1, 2].map((row) => (
                <tr key={row}>
                  <td className="px-4 py-3.5">
                    <div className="h-4 w-20 bg-slate-100 dark:bg-slate-800 rounded animate-pulse" />
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="h-4 w-28 bg-slate-100 dark:bg-slate-800 rounded animate-pulse" />
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="h-4 w-64 bg-slate-100 dark:bg-slate-800 rounded animate-pulse" />
                  </td>
                  <td className="px-4 py-3.5" />
                </tr>
              ))
            ) : (
              result?.addresses.map((entry) => (
                <tr key={entry.chain} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                      {entry.chain}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {entry.standard}
                    </div>
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap font-mono text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                    {entry.path}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs text-slate-900 dark:text-slate-100 break-all">
                    <span className={hidden ? 'seed-blur' : ''}>{entry.address}</span>
                  </td>
                  <td className="px-4 py-3.5 text-right whitespace-nowrap">
                    <button
                      type="button"
                      disabled={hidden}
                      onClick={() => handleCopy(entry.address, entry.chain)}
                      className="inline-flex items-center gap-1.5 min-h-[36px] px-3 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white disabled:opacity-40 disabled:cursor-not-allowed rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap transition-colors"
                    >
                      {copiedKey === entry.chain ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          Copy
                        </>
                      )}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {result && (
        <div className="pt-1">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => setShowSeedHex((prev) => !prev)}
              className="inline-flex items-center gap-1.5 min-h-[40px] text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 transition-colors"
            >
              {showSeedHex ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              {showSeedHex ? 'Hide 512-bit BIP-39 seed hex' : 'Show 512-bit BIP-39 seed hex'}
            </button>

            {showSeedHex && !hidden && (
              <button
                type="button"
                onClick={() => handleCopy(result.seedHex, 'seed-hex')}
                className="inline-flex items-center gap-1.5 min-h-[40px] text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 transition-colors"
              >
                {copiedKey === 'seed-hex' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    Copied seed
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy hex
                  </>
                )}
              </button>
            )}
          </div>

          {showSeedHex && (
            <div className="mt-2 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 font-mono text-xs leading-relaxed text-slate-700 dark:text-slate-300 break-all">
              <span className={hidden ? 'seed-blur' : ''}>{result.seedHex}</span>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
