export function SecurityView() {
  const steps = [
    {
      index: '01',
      title: 'Cryptographic entropy',
      body: 'Every phrase begins as 128 to 256 random bits drawn from your browser’s hardware-backed CSPRNG (window.crypto.getRandomValues) or from your own physical dice and coin rolls hashed with SHA-256.',
    },
    {
      index: '02',
      title: 'SHA-256 checksum',
      body: 'The entropy is hashed with SHA-256, and the first 4 to 8 bits (1 bit per 32 bits of entropy) are appended to the end. That checksum lets wallets immediately catch typos and swapped words during recovery.',
    },
    {
      index: '03',
      title: '11-bit wordlist mapping',
      body: 'The combined bitstream is split into 11-bit chunks (values 0 through 2047). Each chunk maps deterministically to a word in the official 2,048-word BIP-39 dictionary for your chosen language.',
    },
    {
      index: '04',
      title: 'PBKDF2 seed & HD wallets',
      body: 'Your phrase plus an optional passphrase runs through 2,048 rounds of PBKDF2-HMAC-SHA512 to yield a 512-bit master seed, from which Bitcoin, Ethereum, Solana, and thousands of accounts are derived.',
    },
  ];

  const checklist = [
    {
      title: 'Use a hardware wallet or offline machine for real savings',
      detail:
        'Browser tools are great for learning, testing, and development wallets. For significant holdings, generate keys directly inside a dedicated hardware wallet or on an air-gapped computer.',
    },
    {
      title: 'Keep backups strictly physical and offline',
      detail:
        'Write your words on paper or punch them into stainless steel. Never take screenshots, store phrases in cloud notes, email them to yourself, or type them into password managers synced online.',
    },
    {
      title: 'Treat your optional passphrase as part of the key',
      detail:
        'A BIP-39 passphrase changes every single derived wallet address. If you forget it—even with the right 12 or 24 words—your funds cannot be recovered. Store it separately from your word list.',
    },
    {
      title: 'Verify recovery before sending funds',
      detail:
        'Before transferring a meaningful amount, use the backup verification check or restore the phrase on a fresh wallet device to confirm your written words produce the exact same receive address.',
    },
    {
      title: 'Understand the local execution model',
      detail:
        'Keyplate performs all BIP-39, BIP-32, BIP-44, BIP-84, and SLIP-0010 cryptography purely in browser memory. It writes nothing to localStorage, cookies, IndexedDB, or any external server.',
    },
  ];

  return (
    <div className="space-y-12">
      <div className="max-w-2xl">
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 text-balance">
          Security and how BIP-39 works
        </h1>
        <p className="mt-2 text-[15px] leading-relaxed text-slate-600 dark:text-slate-400">
          Understanding how a recovery phrase becomes a multi-chain wallet helps you avoid costly mistakes and verify every step independently.
        </p>
      </div>

      <section className="space-y-5">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          From raw entropy to wallet addresses
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8 border-t border-slate-200 dark:border-slate-800 pt-6">
          {steps.map((step) => (
            <div key={step.index} className="space-y-2">
              <div className="flex items-baseline gap-2.5">
                <span className="font-mono text-xs text-slate-400 dark:text-slate-500 tabular-nums">
                  {step.index}.
                </span>
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  {step.title}
                </h3>
              </div>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400 pl-6">
                {step.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-5">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          Word count and brute-force resistance
        </h2>
        <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                <th className="px-4 py-3">Words</th>
                <th className="px-4 py-3 text-right">Entropy bits</th>
                <th className="px-4 py-3 text-right">Checksum bits</th>
                <th className="px-4 py-3 text-right">Total bits</th>
                <th className="px-4 py-3 text-right">Possible combinations</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70 font-mono text-sm tabular-nums">
              {[
                { words: 12, ent: 128, cs: 4, total: 132, combos: '2¹²⁸ ≈ 3.4 × 10³⁸' },
                { words: 15, ent: 160, cs: 5, total: 165, combos: '2¹⁶⁰ ≈ 1.5 × 10⁴⁸' },
                { words: 18, ent: 192, cs: 6, total: 198, combos: '2¹⁹² ≈ 6.3 × 10⁵⁷' },
                { words: 21, ent: 224, cs: 7, total: 231, combos: '2²²⁴ ≈ 2.7 × 10⁶⁷' },
                { words: 24, ent: 256, cs: 8, total: 264, combos: '2²⁵⁶ ≈ 1.2 × 10⁷⁷' },
              ].map((row) => (
                <tr key={row.words} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">
                    {row.words} words
                  </td>
                  <td className="px-4 py-3 text-right text-slate-700 dark:text-slate-300">{row.ent}</td>
                  <td className="px-4 py-3 text-right text-slate-700 dark:text-slate-300">{row.cs}</td>
                  <td className="px-4 py-3 text-right text-slate-700 dark:text-slate-300">{row.total}</td>
                  <td className="px-4 py-3 text-right text-slate-700 dark:text-slate-300">{row.combos}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          Practical handling guidelines
        </h2>
        <div className="divide-y divide-slate-200 dark:divide-slate-800 border-t border-b border-slate-200 dark:border-slate-800">
          {checklist.map((item) => (
            <div key={item.title} className="py-4 grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-6">
              <h3 className="md:col-span-5 text-sm font-semibold text-slate-900 dark:text-slate-100">
                {item.title}
              </h3>
              <p className="md:col-span-7 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
