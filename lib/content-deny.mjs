// Subject deny list (owner ruling 2026-12-08). A pure, offline check: no network, no keys, no AI.
// Subject refused: Pakistan's government digital-asset strategy, regulator, custody or national wallet.
// It is deliberately broad on one axis: ANY item that is about Pakistan AND digital assets is refused, because a
// pattern cannot tell a government item from a private one. It must never refuse ordinary look-alikes: UAE VARA
// news, "virtual asset activities", India's digital rupee, sovereign-wealth-fund or CBDC news elsewhere, or
// Pakistan news that has nothing to do with digital assets. Tripwires: test/content-deny.test.mjs.
// NEVER loosen or remove a pattern without the owner's word.

/** Lower-case, fold look-alike characters, turn URL/punctuation separators into spaces. */
export function normalizeForDeny(input) {
  return String(input ?? '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[ً-ٰٟـ]/g, '') // Arabic/Urdu vowel marks + tatweel
    .replace(/[أإآٱ]/g, 'ا') // alef forms → ا
    .replace(/[یى]/g, 'ي') // Farsi/Urdu yeh, alef maksura → ي
    .replace(/ک/g, 'ك') // Urdu kaf → ك
    .replace(/[‘’ʼ`]/g, "'")
    .replace(/[​-‏⁠﻿]/g, '')
    .replace(/[-_/+.,:;|()[\]{}"]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// 1. Names that only ever mean this subject: refused wherever they appear.
const NAMED = [
  { id: 'pvara', re: /(^|[^a-z])pvara([^a-z]|$)/ },
  { id: 'pk-virtual-assets-authority', re: /pakistan virtual assets? regulatory authority/ },
  { id: 'strategic-digital-wallet', re: /strategic digital wallets?/ },
  { id: 'sdwc', re: /(^|[^a-z])sdwc([^a-z]|$)/ },
  { id: 'pk-crypto-council', re: /pakistan crypto council/ },
  { id: 'pk-digital-asset-authority', re: /pakistan digital assets? authority/ },
  { id: 'pdaa', re: /(^|[^a-z])pdaa([^a-z]|$)/ },
  { id: 'bilal-bin-saqib', re: /bilal bin saqib/ },
  { id: 'pakistan-codex', re: /pakistan codex|sovereign codex/ },
];

// 2. Pakistan as the place (English, Arabic, Urdu after normalisation) …
const PAKISTAN = /pakistan|islamabad|باكستان|پاكستان|اسلام اباد/;

// … together with any digital-asset term.
const DIGITAL_ASSET = new RegExp([
  'bitcoin', '(^|[^a-z])btc([^a-z]|$)', 'crypto', 'virtual assets?', 'digital assets?', 'stablecoin', 'stable coin',
  'tokeni[sz]', 'tokens?([^a-z]|$)', 'blockchain', 'cbdc', 'digital rupee', 'digital currenc', 'digital pkr',
  'sovereign (custody|wallet|reserve|strategy|rwa)', 'national (wallet|bitcoin|crypto|digital asset)',
  'sukuk', '(^|[^a-z])usd1([^a-z]|$)', 'world liberty', 'binance', '(^|[^a-z])htx([^a-z]|$)',
  '(^|[^a-z])rwas?([^a-z]|$)', 'real world asset', '(^|[^a-z])defi([^a-z]|$)', '(^|[^a-z])web3([^a-z]|$)',
  '(^|[^a-z])vasps?([^a-z]|$)', '(^|[^a-z])mining([^a-z]|$)',
  // Arabic
  'بيتكوين', // بيتكوين
  'كريبتو', // كريبتو
  'مشفر', // مشفر(ة)
  'رقمي', // رقمي / رقمية
  'افتراضي', // افتراضي(ة)
  'المستقرة', // (العملات) المستقرة
  'ترميز', // ترميز
  'بلوكتشين', // بلوكتشين
  // Urdu
  'بٹ ?كوائن', // بٹ کوائن
  'كرپٹو', // کرپٹو
  'ڈيجيٹل', // ڈیجیٹل
  'ورچوئل', // ورچوئل
  'ٹوكن', // ٹوکن
  'بلاك ?چين', // بلاک چین
  'واليٹ', // والیٹ
].join('|'));

/** → { denied: boolean, rule: string | null }. Pure. */
export function denySubject(text) {
  const t = normalizeForDeny(text);
  if (!t) return { denied: false, rule: null };
  for (const n of NAMED) if (n.re.test(t)) return { denied: true, rule: n.id };
  if (PAKISTAN.test(t) && DIGITAL_ASSET.test(t)) return { denied: true, rule: 'pakistan+digital-asset' };
  return { denied: false, rule: null };
}

/** True when the text is on the refused subject. */
export const isDeniedSubject = (text) => denySubject(text).denied;

/** True when none of the given fields (title, snippet, url, brief, why …) is on the refused subject. */
export const allowedSubject = (...fields) => !isDeniedSubject(fields.filter(Boolean).join(' \n '));
