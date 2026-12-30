import type { GeneratedWalletPhrase } from '../lib/crypto';
import { getLanguage } from '../lib/crypto';

interface PrintSheetProps {
  phrase: GeneratedWalletPhrase;
  hasPassphrase: boolean;
}

export function PrintSheet({ phrase, hasPassphrase }: PrintSheetProps) {
  const lang = getLanguage(phrase.language);

  return (
    <div className="print-only text-black bg-white p-2">
      <div className="border-b-2 border-black pb-4 mb-6 flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Keyplate Recovery Sheet</h1>
          <p className="text-xs mt-1 text-neutral-700">
            BIP-39 · {phrase.wordCount} words · {phrase.entropyBits}-bit entropy · {lang.label}
          </p>
        </div>
        <div className="text-right text-xs text-neutral-700">
          <div>Date: ________________________</div>
          <div className="mt-1">Label: _______________________</div>
        </div>
      </div>

      <p className="text-xs leading-relaxed border border-neutral-400 p-3 mb-6 text-neutral-800">
        Keep this sheet offline in a locked, fire- and water-resistant location. Anyone who reads these words in
        order can access and spend all funds derived from this recovery phrase. Never photograph it, email it, or
        upload it to cloud storage.
      </p>

      <div className="grid grid-cols-3 gap-3 mb-8">
        {phrase.words.map((word, idx) => (
          <div
            key={`print-${idx}`}
            className="border border-neutral-800 px-3 py-2.5 flex items-baseline gap-2.5"
          >
            <span className="font-mono text-xs text-neutral-500 w-5 shrink-0 tabular-nums">
              {String(idx + 1).padStart(2, '0')}
            </span>
            <span className="font-mono text-base font-semibold text-black">{word}</span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-6 text-xs border-t border-neutral-400 pt-5">
        <div>
          <div className="font-semibold mb-1.5">Passphrase notice</div>
          <p className="text-neutral-700 leading-relaxed">
            {hasPassphrase
              ? 'An optional BIP-39 passphrase was set when previewing addresses. For safety, it is not printed here—store it separately from this sheet.'
              : 'No optional BIP-39 passphrase was applied during generation.'}
          </p>
        </div>
        <div>
          <div className="font-semibold mb-1.5">Verification fingerprint</div>
          <div className="font-mono text-[11px] text-neutral-700 break-all">
            Checksum bits: {phrase.checksumBits}
          </div>
          <div className="font-mono text-[11px] text-neutral-700 mt-1 break-all">
            Entropy prefix: {phrase.entropyHex.slice(0, 16)}…
          </div>
        </div>
      </div>

      <div className="mt-8 pt-4 border-t border-dashed border-neutral-400 text-[11px] text-neutral-600">
        Backup checklist: [ ] Words verified in exact order &nbsp;&nbsp; [ ] Stored securely offline &nbsp;&nbsp; [ ] Browser tab closed &amp; clipboard cleared
      </div>
    </div>
  );
}
