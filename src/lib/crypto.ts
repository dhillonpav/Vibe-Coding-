import {
  entropyToMnemonic,
  mnemonicToEntropy,
  mnemonicToSeedWebcrypto,
  validateMnemonic,
} from '@scure/bip39';
import { wordlist as czechWordlist } from '@scure/bip39/wordlists/czech.js';
import { wordlist as englishWordlist } from '@scure/bip39/wordlists/english.js';
import { wordlist as frenchWordlist } from '@scure/bip39/wordlists/french.js';
import { wordlist as italianWordlist } from '@scure/bip39/wordlists/italian.js';
import { wordlist as japaneseWordlist } from '@scure/bip39/wordlists/japanese.js';
import { wordlist as koreanWordlist } from '@scure/bip39/wordlists/korean.js';
import { wordlist as portugueseWordlist } from '@scure/bip39/wordlists/portuguese.js';
import { wordlist as simplifiedChineseWordlist } from '@scure/bip39/wordlists/simplified-chinese.js';
import { wordlist as spanishWordlist } from '@scure/bip39/wordlists/spanish.js';
import { wordlist as traditionalChineseWordlist } from '@scure/bip39/wordlists/traditional-chinese.js';
import { HDKey } from '@scure/bip32';
import { base58, bech32 } from '@scure/base';
import { ed25519 } from '@noble/curves/ed25519.js';
import { secp256k1 } from '@noble/curves/secp256k1.js';
import { hmac } from '@noble/hashes/hmac.js';
import { ripemd160 } from '@noble/hashes/legacy.js';
import { sha256, sha512 } from '@noble/hashes/sha2.js';
import { keccak_256 } from '@noble/hashes/sha3.js';
import { bytesToHex, utf8ToBytes } from '@noble/hashes/utils.js';

export type WordCount = 12 | 15 | 18 | 21 | 24;

export type LanguageCode =
  | 'en'
  | 'es'
  | 'fr'
  | 'it'
  | 'pt'
  | 'cs'
  | 'ja'
  | 'ko'
  | 'zh-cn'
  | 'zh-tw';

export interface LanguageOption {
  code: LanguageCode;
  label: string;
  wordlist: string[];
  separator: string;
}

export const LANGUAGES: LanguageOption[] = [
  { code: 'en', label: 'English', wordlist: englishWordlist, separator: ' ' },
  { code: 'es', label: 'Spanish', wordlist: spanishWordlist, separator: ' ' },
  { code: 'fr', label: 'French', wordlist: frenchWordlist, separator: ' ' },
  { code: 'it', label: 'Italian', wordlist: italianWordlist, separator: ' ' },
  { code: 'pt', label: 'Portuguese', wordlist: portugueseWordlist, separator: ' ' },
  { code: 'cs', label: 'Czech', wordlist: czechWordlist, separator: ' ' },
  { code: 'ja', label: 'Japanese', wordlist: japaneseWordlist, separator: '\u3000' },
  { code: 'ko', label: 'Korean', wordlist: koreanWordlist, separator: ' ' },
  { code: 'zh-cn', label: 'Chinese (Simplified)', wordlist: simplifiedChineseWordlist, separator: ' ' },
  { code: 'zh-tw', label: 'Chinese (Traditional)', wordlist: traditionalChineseWordlist, separator: ' ' },
];

export const WORD_COUNT_OPTIONS: { count: WordCount; entropyBits: number; checksumBits: number }[] = [
  { count: 12, entropyBits: 128, checksumBits: 4 },
  { count: 15, entropyBits: 160, checksumBits: 5 },
  { count: 18, entropyBits: 192, checksumBits: 6 },
  { count: 21, entropyBits: 224, checksumBits: 7 },
  { count: 24, entropyBits: 256, checksumBits: 8 },
];

export function getLanguage(code: LanguageCode): LanguageOption {
  return LANGUAGES.find((lang) => lang.code === code) ?? LANGUAGES[0];
}

export function getEntropyBytesLength(count: WordCount): number {
  return (count * 32) / 24;
}

export function bytesToBinary(bytes: Uint8Array): string {
  let out = '';
  for (let i = 0; i < bytes.length; i++) {
    out += bytes[i].toString(2).padStart(8, '0');
  }
  return out;
}

export function getChecksumBits(entropy: Uint8Array): string {
  const digest = sha256(entropy);
  const checksumLength = entropy.length / 4;
  return bytesToBinary(digest).slice(0, checksumLength);
}

export interface GeneratedWalletPhrase {
  mnemonic: string;
  words: string[];
  entropyHex: string;
  entropyBinary: string;
  checksumBits: string;
  entropyBits: number;
  language: LanguageCode;
  wordCount: WordCount;
  wordIndexes: number[];
}

export function buildPhraseFromEntropy(
  entropy: Uint8Array,
  language: LanguageCode
): GeneratedWalletPhrase {
  const lang = getLanguage(language);
  const mnemonic = entropyToMnemonic(entropy, lang.wordlist);
  const words = mnemonic.normalize('NFKD').split(/\s+/).filter(Boolean);
  const wordIndexes = words.map((w) => lang.wordlist.indexOf(w));
  const entropyHex = bytesToHex(entropy);
  const entropyBinary = bytesToBinary(entropy);
  const checksumBits = getChecksumBits(entropy);
  const wordCount = words.length as WordCount;

  return {
    mnemonic,
    words,
    entropyHex,
    entropyBinary,
    checksumBits,
    entropyBits: entropy.length * 8,
    language,
    wordCount,
    wordIndexes,
  };
}

export function generateRandomPhrase(
  wordCount: WordCount,
  language: LanguageCode
): GeneratedWalletPhrase {
  const byteLength = getEntropyBytesLength(wordCount);
  const entropy = new Uint8Array(byteLength);
  crypto.getRandomValues(entropy);
  return buildPhraseFromEntropy(entropy, language);
}

export function generatePhraseFromManualEvents(
  rawEvents: string,
  wordCount: WordCount,
  language: LanguageCode
): GeneratedWalletPhrase {
  const hash = sha256(utf8ToBytes(rawEvents));
  const byteLength = getEntropyBytesLength(wordCount);
  const entropy = hash.slice(0, byteLength);
  return buildPhraseFromEntropy(entropy, language);
}

export function formatMnemonicForCopy(words: string[], language: LanguageCode): string {
  const lang = getLanguage(language);
  return words.join(lang.separator);
}

export interface DerivedAddress {
  chain: 'Bitcoin' | 'Ethereum' | 'Solana';
  standard: string;
  path: string;
  address: string;
  publicKeyHex: string;
}

export interface DerivationResult {
  seedHex: string;
  addresses: DerivedAddress[];
}

function toEip55Address(rawHex: string): string {
  const clean = rawHex.toLowerCase().replace(/^0x/, '');
  const hashHex = bytesToHex(keccak_256(utf8ToBytes(clean)));
  let result = '0x';
  for (let i = 0; i < clean.length; i++) {
    const char = clean[i];
    if (parseInt(hashHex[i], 16) >= 8) {
      result += char.toUpperCase();
    } else {
      result += char;
    }
  }
  return result;
}

function deriveSlip10Ed25519(seed: Uint8Array, path: string): { privateKey: Uint8Array; publicKey: Uint8Array } {
  const master = hmac(sha512, utf8ToBytes('ed25519 seed'), seed);
  let key: Uint8Array = master.slice(0, 32);
  let chainCode: Uint8Array = master.slice(32, 64);

  const segments = path
    .split('/')
    .slice(1)
    .map((segment) => {
      const hardened = segment.endsWith("'");
      const idx = parseInt(hardened ? segment.slice(0, -1) : segment, 10);
      return (idx + (hardened ? 0x80000000 : 0)) >>> 0;
    });

  for (const index of segments) {
    const data = new Uint8Array(1 + 32 + 4);
    data[0] = 0;
    data.set(key, 1);
    new DataView(data.buffer).setUint32(33, index, false);
    const next = hmac(sha512, chainCode, data);
    key = next.slice(0, 32);
    chainCode = next.slice(32, 64);
  }

  const publicKey = ed25519.getPublicKey(key);
  return { privateKey: key, publicKey };
}

export async function deriveWalletPreview(
  mnemonic: string,
  passphrase: string,
  accountIndex: number = 0
): Promise<DerivationResult> {
  const normalized = mnemonic.normalize('NFKD').trim();
  const seed = await mnemonicToSeedWebcrypto(normalized, passphrase.normalize('NFKD'));
  const seedHex = bytesToHex(seed);
  const root = HDKey.fromMasterSeed(seed);

  // Bitcoin Native SegWit (BIP-84)
  const btcPath = `m/84'/0'/0'/0/${accountIndex}`;
  const btcNode = root.derive(btcPath);
  if (!btcNode.publicKey) {
    throw new Error('Unable to derive Bitcoin public key');
  }
  const hash160 = ripemd160(sha256(btcNode.publicKey));
  const btcWords = bech32.toWords(hash160);
  const btcAddress = bech32.encode('bc', [0, ...btcWords]);

  // Ethereum (BIP-44 + EIP-55)
  const ethPath = `m/44'/60'/0'/0/${accountIndex}`;
  const ethNode = root.derive(ethPath);
  if (!ethNode.privateKey) {
    throw new Error('Unable to derive Ethereum private key');
  }
  const ethUncompressed = secp256k1.getPublicKey(ethNode.privateKey, false);
  const ethHash = keccak_256(ethUncompressed.slice(1));
  const ethAddress = toEip55Address(bytesToHex(ethHash.slice(12)));

  // Solana (SLIP-0010 Ed25519, Phantom/Solflare standard path)
  const solPath = `m/44'/501'/${accountIndex}'/0'`;
  const solNode = deriveSlip10Ed25519(seed, solPath);
  const solAddress = base58.encode(solNode.publicKey);

  return {
    seedHex,
    addresses: [
      {
        chain: 'Bitcoin',
        standard: 'Native SegWit (BIP-84)',
        path: btcPath,
        address: btcAddress,
        publicKeyHex: bytesToHex(btcNode.publicKey),
      },
      {
        chain: 'Ethereum',
        standard: 'EIP-55 (BIP-44)',
        path: ethPath,
        address: ethAddress,
        publicKeyHex: bytesToHex(ethNode.publicKey ?? new Uint8Array()),
      },
      {
        chain: 'Solana',
        standard: 'Ed25519 (SLIP-0010)',
        path: solPath,
        address: solAddress,
        publicKeyHex: bytesToHex(solNode.publicKey),
      },
    ],
  };
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[] = Array.from({ length: n + 1 }, (_, i) => i);
  for (let i = 1; i <= m; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const temp = dp[j];
      if (a[i - 1] === b[j - 1]) {
        dp[j] = prev;
      } else {
        dp[j] = 1 + Math.min(prev, dp[j], dp[j - 1]);
      }
      prev = temp;
    }
  }
  return dp[n];
}

export function getWordSuggestions(word: string, language: LanguageCode): string[] {
  if (!word) return [];
  const lang = getLanguage(language);
  const lower = word.toLowerCase().normalize('NFKD');
  const prefixMatches = lang.wordlist.filter((w) => w.startsWith(lower)).slice(0, 3);
  if (prefixMatches.length >= 3) return prefixMatches;

  const scored = lang.wordlist
    .map((w) => ({ w, dist: levenshtein(lower, w) }))
    .filter((entry) => entry.dist <= 2)
    .sort((a, b) => a.dist - b.dist)
    .map((entry) => entry.w);

  return Array.from(new Set([...prefixMatches, ...scored])).slice(0, 4);
}

export interface InspectedWord {
  position: number;
  word: string;
  valid: boolean;
  index: number;
  bits11: string;
  suggestions: string[];
}

export interface InspectionResult {
  rawCount: number;
  expectedCountValid: boolean;
  allWordsInList: boolean;
  checksumValid: boolean;
  detectedLanguage: LanguageCode | null;
  words: InspectedWord[];
  normalizedMnemonic: string;
  entropyHex: string | null;
  entropyBinary: string | null;
  checksumBits: string | null;
  expectedChecksumBits: string | null;
  entropyBits: number | null;
}

export function detectMnemonicLanguage(input: string): LanguageCode | null {
  const words = input.normalize('NFKD').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return null;

  let bestLang: LanguageCode | null = null;
  let bestScore = 0;

  for (const lang of LANGUAGES) {
    let score = 0;
    for (const w of words) {
      if (lang.wordlist.includes(w.toLowerCase())) {
        score++;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestLang = lang.code;
    }
  }

  return bestScore > 0 ? bestLang : null;
}

export function inspectMnemonic(input: string, language: LanguageCode): InspectionResult {
  const lang = getLanguage(language);
  const rawWords = input
    .normalize('NFKD')
    .trim()
    .split(/[\s\u3000,]+/)
    .filter(Boolean)
    .map((w) => w.toLowerCase());

  const validCounts = new Set([12, 15, 18, 21, 24]);
  const expectedCountValid = validCounts.has(rawWords.length);

  const words: InspectedWord[] = rawWords.map((word, idx) => {
    const listIndex = lang.wordlist.indexOf(word);
    const valid = listIndex !== -1;
    return {
      position: idx + 1,
      word,
      valid,
      index: listIndex,
      bits11: valid ? listIndex.toString(2).padStart(11, '0') : '-----------',
      suggestions: valid ? [] : getWordSuggestions(word, language),
    };
  });

  const allWordsInList = words.length > 0 && words.every((w) => w.valid);
  const normalizedMnemonic = rawWords.join(' ');
  const checksumValid =
    expectedCountValid && allWordsInList && validateMnemonic(normalizedMnemonic, lang.wordlist);

  let entropyHex: string | null = null;
  let entropyBinary: string | null = null;
  let checksumBits: string | null = null;
  let expectedChecksumBits: string | null = null;
  let entropyBits: number | null = null;

  if (expectedCountValid && allWordsInList) {
    const totalBits = words.map((w) => w.bits11).join('');
    const csLen = rawWords.length / 3;
    const entLen = totalBits.length - csLen;
    entropyBinary = totalBits.slice(0, entLen);
    checksumBits = totalBits.slice(entLen);
    entropyBits = entLen;

    const entBytes = new Uint8Array(entLen / 8);
    for (let i = 0; i < entBytes.length; i++) {
      entBytes[i] = parseInt(entropyBinary.slice(i * 8, i * 8 + 8), 2);
    }
    expectedChecksumBits = getChecksumBits(entBytes);

    if (checksumValid) {
      entropyHex = bytesToHex(mnemonicToEntropy(normalizedMnemonic, lang.wordlist));
    } else {
      entropyHex = bytesToHex(entBytes);
    }
  }

  return {
    rawCount: rawWords.length,
    expectedCountValid,
    allWordsInList,
    checksumValid,
    detectedLanguage: detectMnemonicLanguage(input),
    words,
    normalizedMnemonic,
    entropyHex,
    entropyBinary,
    checksumBits,
    expectedChecksumBits,
    entropyBits,
  };
}
