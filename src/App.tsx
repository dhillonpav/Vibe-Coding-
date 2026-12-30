import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Dices,
  Eye,
  EyeOff,
  Hash,
  KeyRound,
  Moon,
  Printer,
  RefreshCw,
  Shield,
  ShieldCheck,
  Sun,
  Trash2,
} from 'lucide-react';
import { AddressPreview } from './components/AddressPreview';
import { BackupQuizModal } from './components/BackupQuizModal';
import { EntropyView } from './components/EntropyView';
import { PrintSheet } from './components/PrintSheet';
import { OfflineNotice, PWAInstallButton } from './components/PWAInstallButton';
import { SecurityView } from './components/SecurityView';
import { SeedGrid } from './components/SeedGrid';
import { VerifierView } from './components/VerifierView';
import {
  LANGUAGES,
  WORD_COUNT_OPTIONS,
  formatMnemonicForCopy,
  generateRandomPhrase,
  getLanguage,
  type GeneratedWalletPhrase,
  type LanguageCode,
  type WordCount,
} from './lib/crypto';

type NavTab = 'generator' | 'verifier' | 'entropy' | 'security';

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('generator');
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem('keyplate-theme') === 'dark';
    } catch {
      return false;
    }
  });

  const [wordCount, setWordCount] = useState<WordCount>(12);
  const [language, setLanguage] = useState<LanguageCode>('en');
  const [phrase, setPhrase] = useState<GeneratedWalletPhrase | null>(() =>
    generateRandomPhrase(12, 'en')
  );
  const [hidden, setHidden] = useState(false);
  const [showIndexes, setShowIndexes] = useState(false);
  const [passphrase, setPassphrase] = useState('');
  const [showPassphrase, setShowPassphrase] = useState(false);
  const [showTechnicalDetails, setShowTechnicalDetails] = useState(false);
  const [copied, setCopied] = useState(false);
  const [clipboardUsed, setClipboardUsed] = useState(false);
  const [clipboardCleared, setClipboardCleared] = useState(false);
  const [quizOpen, setQuizOpen] = useState(false);
  const [backupVerified, setBackupVerified] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem('keyplate-theme', darkMode ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }, [darkMode]);

  const handleGenerate = (nextCount: WordCount = wordCount, nextLang: LanguageCode = language) => {
    setPhrase(generateRandomPhrase(nextCount, nextLang));
    setBackupVerified(false);
    setCopied(false);
    setClipboardCleared(false);
    setActiveTab('generator');
  };

  const handleWordCountChange = (nextCount: WordCount) => {
    setWordCount(nextCount);
    setPhrase(generateRandomPhrase(nextCount, language));
    setBackupVerified(false);
    setCopied(false);
  };

  const handleLanguageChange = (nextLang: LanguageCode) => {
    setLanguage(nextLang);
    setPhrase(generateRandomPhrase(wordCount, nextLang));
    setBackupVerified(false);
    setCopied(false);
  };

  const handleCopyPhrase = async () => {
    if (!phrase) return;
    try {
      await navigator.clipboard.writeText(formatMnemonicForCopy(phrase.words, phrase.language));
      setCopied(true);
      setClipboardUsed(true);
      setClipboardCleared(false);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard may be unavailable
    }
  };

  const handleClearClipboard = async () => {
    try {
      await navigator.clipboard.writeText('');
      setClipboardUsed(false);
      setClipboardCleared(true);
      window.setTimeout(() => setClipboardCleared(false), 2000);
    } catch {
      // Clipboard may be unavailable
    }
  };

  const handleWipe = () => {
    setPhrase(null);
    setPassphrase('');
    setBackupVerified(false);
    setCopied(false);
  };

  const handlePrint = () => {
    if (!phrase) return;
    const prevHidden = hidden;
    if (prevHidden) setHidden(false);
    window.setTimeout(() => {
      window.print();
      if (prevHidden) setHidden(true);
    }, 60);
  };

  const handleUseManualPhrase = (manualPhrase: GeneratedWalletPhrase) => {
    setPhrase(manualPhrase);
    setWordCount(manualPhrase.wordCount);
    setLanguage(manualPhrase.language);
    setHidden(false);
    setBackupVerified(false);
    setActiveTab('generator');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navItems: { id: NavTab; label: string; icon: typeof KeyRound }[] = [
    { id: 'generator', label: 'Generator', icon: KeyRound },
    { id: 'verifier', label: 'Verifier', icon: ShieldCheck },
    { id: 'entropy', label: 'Entropy', icon: Dices },
    { id: 'security', label: 'Security', icon: Shield },
  ];

  const currentLang = getLanguage(language);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Print-only recovery sheet */}
      {phrase && <PrintSheet phrase={phrase} hasPassphrase={passphrase.length > 0} />}

      {/* Strict 3-Zone Top Navigation Bar (single compact 56px bar on mobile for Z Fold cover screen) */}
      <header className="no-print sticky top-0 z-30 pt-safe bg-slate-50/95 dark:bg-slate-950/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800">
        <div className="fold-header-inner max-w-6xl mx-auto px-safe sm:px-6 lg:px-8 h-14 md:h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <a
            href="#generator"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('generator');
            }}
            className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0"
          >
            Keyplate
          </a>

          {/* Zone 2: Single-line navigation links (unfolded tablet / desktop) */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium" aria-label="Primary navigation">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                    isActive
                      ? 'border-slate-900 text-slate-900 dark:border-slate-100 dark:text-slate-100'
                      : 'border-transparent text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => handleGenerate()}
              className="inline-flex items-center gap-2 min-h-[40px] md:min-h-[38px] px-3.5 md:px-4 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white rounded-lg whitespace-nowrap shrink-0 active:scale-[0.98] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Generate New
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="no-print flex-1 max-w-6xl w-full mx-auto px-safe sm:px-6 lg:px-8 py-6 sm:py-10 pb-24 md:pb-12">
        {activeTab === 'generator' && (
          <div className="space-y-8">
            {/* Heading & quiet unboxed metadata */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div className="max-w-2xl">
                <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 text-balance">
                  Crypto wallet seed phrase generator
                </h1>
                <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-slate-500 dark:text-slate-400">
                  <span>BIP-39 standard</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {phrase ? `${phrase.entropyBits}-bit entropy` : `${WORD_COUNT_OPTIONS.find((o) => o.count === wordCount)?.entropyBits}-bit entropy`}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{currentLang.label} wordlist</span>
                  <span aria-hidden="true">·</span>
                  <span>Generated locally via Web Crypto</span>
                </div>
              </div>

              <div className="self-start lg:self-end flex items-center gap-2 shrink-0">
                <PWAInstallButton />
                <button
                  type="button"
                  onClick={() => setDarkMode((prev) => !prev)}
                  aria-label={darkMode ? 'Switch to light theme' : 'Switch to dark theme'}
                  className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg whitespace-nowrap shrink-0 transition-colors"
                >
                  {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                  {darkMode ? 'Light mode' : 'Dark mode'}
                </button>
              </div>
            </div>

            {/* Subtle, honest security notice */}
            <div className="flex items-start gap-3 px-4 py-3 rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/25 text-sm text-amber-900 dark:text-amber-200">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700 dark:text-amber-400" />
              <p className="leading-relaxed">
                This tool runs completely in your browser memory and never saves or transmits phrases. For large or long-term holdings, generate keys on an offline device or dedicated hardware wallet.
              </p>
            </div>

            {/* Workspace Toolbar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3.5 pb-5 border-b border-slate-200 dark:border-slate-800">
              <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3">
                <div className="grid grid-cols-5 sm:flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800/80 rounded-xl" role="group" aria-label="Word count">
                  {WORD_COUNT_OPTIONS.map((opt) => (
                    <button
                      key={opt.count}
                      type="button"
                      onClick={() => handleWordCountChange(opt.count)}
                      className={`min-h-[40px] sm:min-h-[32px] px-3 py-1.5 font-mono text-xs font-medium rounded-lg tabular-nums whitespace-nowrap shrink-0 transition-colors ${
                        wordCount === opt.count
                          ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                      }`}
                    >
                      {opt.count}
                    </button>
                  ))}
                </div>

                <select
                  aria-label="Wordlist language"
                  value={language}
                  onChange={(e) => handleLanguageChange(e.target.value as LanguageCode)}
                  className="h-11 sm:h-9 px-3 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-300 dark:focus:ring-slate-700"
                >
                  {LANGUAGES.map((lang) => (
                    <option key={lang.code} value={lang.code}>
                      {lang.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 sm:flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowIndexes((prev) => !prev)}
                  className={`inline-flex items-center justify-center gap-1.5 px-3 min-h-[44px] sm:min-h-[36px] text-xs font-medium rounded-lg border whitespace-nowrap shrink-0 transition-colors ${
                    showIndexes
                      ? 'border-slate-900 bg-slate-900 text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Hash className="w-3.5 h-3.5" />
                  Word indexes
                </button>

                <button
                  type="button"
                  onClick={() => setHidden((prev) => !prev)}
                  className="inline-flex items-center justify-center gap-1.5 px-3 min-h-[44px] sm:min-h-[36px] text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white whitespace-nowrap shrink-0 transition-colors"
                >
                  {hidden ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  {hidden ? 'Reveal words' : 'Hide words'}
                </button>
              </div>
            </div>

            {/* Primary Focal Anchor: Seed Phrase Grid */}
            {phrase ? (
              <div className="space-y-5">
                <div className="space-y-2.5">
                  <SeedGrid
                    words={phrase.words}
                    wordIndexes={phrase.wordIndexes}
                    hidden={hidden}
                    showIndexes={showIndexes}
                  />
                  {hidden && (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Words are hidden. Tap or hover any slot to peek individually, or select Reveal words.
                    </p>
                  )}
                </div>

                {/* Action strip */}
                <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleCopyPhrase}
                      className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white rounded-lg whitespace-nowrap shrink-0 transition-colors"
                    >
                      {copied ? (
                        <>
                          <Check className="w-4 h-4" />
                          Copied phrase
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          Copy phrase
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setQuizOpen(true)}
                      className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg whitespace-nowrap shrink-0 transition-colors"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      Verify backup
                    </button>

                    <button
                      type="button"
                      onClick={handlePrint}
                      className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg whitespace-nowrap shrink-0 transition-colors"
                    >
                      <Printer className="w-4 h-4" />
                      Print sheet
                    </button>

                    {backupVerified && (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400 pl-1 whitespace-nowrap">
                        <CheckCircle2 className="w-4 h-4" />
                        Backup confirmed
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-4">
                    {(clipboardUsed || clipboardCleared) && (
                      <button
                        type="button"
                        onClick={handleClearClipboard}
                        className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 whitespace-nowrap transition-colors"
                      >
                        {clipboardCleared ? 'Clipboard cleared' : 'Clear clipboard'}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={handleWipe}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400 whitespace-nowrap shrink-0 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                      Wipe
                    </button>
                  </div>
                </div>

                {/* Passphrase & Entropy Details (straddles Z Fold crease cleanly when unfolded) */}
                <div className="fold-split-container grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6 pt-6 border-t border-slate-200 dark:border-slate-800">
                  <div className="lg:col-span-5 space-y-2">
                    <div className="flex items-center justify-between">
                      <label htmlFor="optional-passphrase" className="text-sm font-medium text-slate-900 dark:text-slate-100">
                        Optional BIP-39 passphrase
                      </label>
                      <span className="text-xs text-slate-500 dark:text-slate-400">25th word</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        id="optional-passphrase"
                        type={showPassphrase ? 'text' : 'password'}
                        autoComplete="off"
                        autoCorrect="off"
                        autoCapitalize="none"
                        spellCheck={false}
                        value={passphrase}
                        onChange={(e) => setPassphrase(e.target.value)}
                        placeholder="Leave blank for standard wallet"
                        className="flex-1 h-10 px-3.5 font-mono text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-300 dark:focus:ring-slate-700"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassphrase((p) => !p)}
                        className="h-10 px-3.5 text-xs font-medium text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg whitespace-nowrap shrink-0 transition-colors"
                      >
                        {showPassphrase ? 'Hide' : 'Show'}
                      </button>
                    </div>
                    <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                      Creates a separate wallet derived from the same words. Never lose this passphrase if you add funds to it.
                    </p>
                  </div>

                  <div className="lg:col-span-7 space-y-2">
                    <button
                      type="button"
                      onClick={() => setShowTechnicalDetails((prev) => !prev)}
                      className="w-full flex items-center justify-between text-left py-1 text-sm font-medium text-slate-900 dark:text-slate-100 hover:text-slate-700 dark:hover:text-slate-300 transition-colors"
                    >
                      <span>Entropy and checksum details</span>
                      {showTechnicalDetails ? (
                        <ChevronUp className="w-4 h-4 text-slate-400" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-400" />
                      )}
                    </button>

                    {showTechnicalDetails ? (
                      <div className="space-y-3 pt-1">
                        <div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">
                            Raw entropy ({phrase.entropyBits} bits hexadecimal)
                          </div>
                          <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 font-mono text-xs text-slate-900 dark:text-slate-100 break-all">
                            <span className={hidden ? 'seed-blur' : ''}>{phrase.entropyHex}</span>
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
                          <div>
                            <span className="text-slate-500 dark:text-slate-400 mr-2">SHA-256 checksum bits:</span>
                            <span className={`font-mono font-medium text-emerald-700 dark:text-emerald-400 tracking-wider ${hidden ? 'seed-blur' : ''}`}>
                              {phrase.checksumBits}
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-500 dark:text-slate-400 mr-2">Total encoded bits:</span>
                            <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                              {phrase.entropyBits + phrase.checksumBits.length} ({phrase.wordCount} × 11)
                            </span>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                        Inspect the exact hexadecimal entropy and SHA-256 checksum bits used to construct these {phrase.wordCount} words.
                      </p>
                    )}
                  </div>
                </div>

                {/* Derived Addresses */}
                <div className="pt-6 border-t border-slate-200 dark:border-slate-800">
                  <AddressPreview
                    mnemonic={phrase.mnemonic}
                    passphrase={passphrase}
                    hidden={hidden}
                  />
                </div>
              </div>
            ) : (
              <div className="py-20 text-center border border-dashed border-slate-300 dark:border-slate-700 rounded-xl bg-white/50 dark:bg-slate-900/30">
                <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                  Recovery phrase wiped from memory
                </h2>
                <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                  The previous phrase has been cleared from the screen. Generate a fresh phrase whenever you need one.
                </p>
                <button
                  type="button"
                  onClick={() => handleGenerate()}
                  className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white rounded-lg transition-colors"
                >
                  <RefreshCw className="w-4 h-4" />
                  Generate new phrase
                </button>
              </div>
            )}
          </div>
        )}

        {activeTab === 'verifier' && <VerifierView />}

        {activeTab === 'entropy' && <EntropyView onUsePhrase={handleUseManualPhrase} />}

        {activeTab === 'security' && <SecurityView />}
      </main>

      {/* Quiet Footer */}
      <footer className="no-print border-t border-slate-200 dark:border-slate-800 mt-auto pb-20 md:pb-0">
        <div className="max-w-6xl mx-auto px-safe sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div>
            Keyplate · Runs entirely offline in your browser · No server requests or storage
          </div>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => {
                setActiveTab('verifier');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hover:text-slate-900 dark:hover:text-slate-100 transition-colors whitespace-nowrap"
            >
              Verify phrase
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('security');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hover:text-slate-900 dark:hover:text-slate-100 transition-colors whitespace-nowrap"
            >
              Security guide
            </button>
            <button
              type="button"
              onClick={() => setDarkMode((prev) => !prev)}
              className="hover:text-slate-900 dark:hover:text-slate-100 transition-colors whitespace-nowrap"
            >
              {darkMode ? 'Light theme' : 'Dark theme'}
            </button>
          </div>
        </div>
      </footer>

      {/* Fixed Bottom Thumb-Zone Navigation (mobile & Z Fold cover screen) */}
      <nav
        aria-label="Bottom navigation"
        className="no-print md:hidden fixed bottom-0 left-0 right-0 z-30 pb-safe bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800"
      >
        <div className="grid grid-cols-4 h-16">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`flex flex-col items-center justify-center gap-1 min-h-[48px] transition-colors ${
                  isActive
                    ? 'text-slate-900 dark:text-slate-100'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Icon className="w-5 h-5" strokeWidth={isActive ? 2.25 : 1.75} />
                <span className={`text-[11px] leading-none tracking-tight ${isActive ? 'font-semibold' : 'font-medium'}`}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {quizOpen && phrase && (
        <BackupQuizModal
          words={phrase.words}
          onClose={() => setQuizOpen(false)}
          onVerified={() => setBackupVerified(true)}
        />
      )}

      <OfflineNotice />
    </div>
  );
}
