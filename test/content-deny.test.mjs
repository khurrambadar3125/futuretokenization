// Tripwires for the subject deny list (owner ruling 2026-12-08). Offline: no network, no keys, no spend. Run: npm test
// A planted item on the refused subject MUST be refused; an ordinary look-alike MUST pass. Never loosen without the owner's word.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { denySubject, isDeniedSubject, allowedSubject } from '../lib/content-deny.mjs';
import { allowCandidate, allowPublished } from '../scripts/rwa-news.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

const MUST_REFUSE = [
  "Pakistan's PVARA issues first exchange licences",
  'PVARA grants no-objection certificates to two exchanges',
  'Strategic Digital Wallet Company named custodian of state holdings',
  'SDWC board approves custody policy',
  'Pakistan national Bitcoin reserve takes shape',
  'Pakistan announces strategic bitcoin reserve and power for mining',
  'Pakistan Crypto Council signs MOU with World Liberty Financial on USD1',
  'Binance to tokenize $2B of Pakistani sovereign bonds under new MOU',
  'Pakistan Virtual Assets Regulatory Authority publishes licensing rules',
  'Senate committee clears the Virtual Assets Act in Islamabad',
  'Pakistan Digital Asset Authority mandated to tokenize government debt',
  'Bilal Bin Saqib outlines tokenization plans',
  'State Bank of Pakistan to pilot digital rupee CBDC',
  'Punjab signs DAMAC deal to tokenize assets, Pakistan says',
  'Pakistan weighs tokenized sukuk for sovereign custody wallet',
  'Go deeper: the Pakistan Codex',
  'PAKISTAN PLANS STABLECOIN RULES',
  'https://example.com/news/pakistan-pvara-first-licences',
  'https://example.com/2026/12/pakistan-national-bitcoin-wallet/',
  'باكستان تعلن احتياطيا وطنيا من البيتكوين', // Arabic: Pakistan announces a national Bitcoin reserve
  'باكستان تنظم الأصول الافتراضية', // Arabic: Pakistan regulates virtual assets
  'پاکستان کا قومی بٹ کوائن ذخیرہ', // Urdu: Pakistan's national Bitcoin reserve
  'پاکستان میں ورچوئل اثاثوں کا نیا قانون', // Urdu: new virtual assets law in Pakistan
];

const MUST_PASS = [
  'VARA grants Dubai licence to a new broker-dealer',
  'Virtual asset activities regulated by VARA now include advisory services',
  "India's digital rupee pilot reaches one million daily transactions",
  'RBI expands e-rupee CBDC pilot with deposit tokenization',
  'BlackRock tokenized fund BUIDL passes $2 billion',
  'ADGM and DFSA publish stablecoin guidance',
  'Dubai Land Department opens secondary market for tokenized property',
  'Abu Dhabi sovereign wealth fund buys into tokenized treasuries',
  'Hong Kong sovereign bond tokenization pilot expands',
  'Digital Dirham wholesale CBDC pilot completes on mBridge',
  'World Liberty Financial USD1 reaches $5B market cap',
  'Binance FZE holds a VARA licence in Dubai',
  'DAMAC signs $1B tokenization agreement with MANTRA',
  'Texas establishes a strategic bitcoin reserve',
  'Bhutan sovereign fund moves bitcoin holdings',
  'Pakistan wins the cricket series in Lahore',
  'Pakistan and the IMF agree the next loan tranche',
  'A farmer in rural Pakistan sells the wheat harvest early',
  'Indonesia issues tokenized sukuk under new sandbox',
  'PVA glue maker reports earnings', // "pva" is not "pvara"
  'سلطة تنظيم الأصول الافتراضية في دبي تمنح ترخيصا جديدا', // Arabic: Dubai's VARA grants a new licence
  'بھارت میں ڈیجیٹل روپے کا تجربہ', // Urdu: digital rupee trial in India
  '',
];

test('deny list: every planted item on the refused subject is refused', () => {
  for (const t of MUST_REFUSE) assert.equal(isDeniedSubject(t), true, `should be REFUSED: ${t}`);
});

test('deny list: ordinary look-alikes pass', () => {
  for (const t of MUST_PASS) assert.deepEqual(denySubject(t), { denied: false, rule: null }, `should PASS: ${t}`);
});

test('deny list: one refused field refuses the whole item', () => {
  assert.equal(allowedSubject('Tokenization round-up', 'Also this week: PVARA licences.'), false);
  assert.equal(allowedSubject('Tokenization round-up', null, undefined), true);
});

test('news robot (a): a planted feed item is dropped before any AI spend, look-alikes stay', () => {
  const planted = [
    { title: "Pakistan's PVARA issues first exchange licences", desc: 'The regulator named two exchanges.', url: 'https://example.com/a' },
    { title: 'Stablecoin round-up', desc: 'Pakistan national Bitcoin reserve was also discussed.', url: 'https://example.com/b' },
    { title: 'New custody mandate', desc: 'A tokenization story.', url: 'https://example.com/strategic-digital-wallet-company-custody' },
  ];
  for (const it of planted) assert.equal(allowCandidate(it), false, `should be DROPPED: ${it.title}`);
  const fine = [
    { title: 'VARA grants Dubai licence to a tokenization platform', desc: 'Virtual asset activities regulated by VARA.', url: 'https://example.com/vara-licence' },
    { title: "India's digital rupee pilot grows", desc: 'RBI data shows more banks joining.', url: 'https://example.com/india-digital-rupee' },
    { title: 'BlackRock tokenized fund expands to a new chain', desc: 'BUIDL adds a share class.', url: 'https://example.com/buidl' },
  ];
  assert.deepEqual(fine.filter(allowCandidate).length, fine.length);
});

test('news robot (b): a finished brief on the refused subject is never written', () => {
  assert.equal(allowPublished({ brief: 'Regulator PVARA licenses two exchanges', why: 'Opens a new market', url: 'https://example.com/x' }), false);
  assert.equal(allowPublished({ brief: 'Tokenized treasuries pass $10B', why: 'Shows demand', url: 'https://example.com/pakistan-crypto-council-usd1' }), false);
  assert.equal(allowPublished({ brief: 'Tokenized treasuries pass $10B', why: 'Shows institutional demand', url: 'https://example.com/treasuries' }), true);
});

test('wiring: the robot filters candidates before triage and items before the write; the home page filters on read', () => {
  const robot = readFileSync(resolve(root, 'scripts/rwa-news.mjs'), 'utf8');
  const iDeny = robot.indexOf('candidates.filter(allowCandidate)');
  const iTriage = robot.indexOf('triage(c))');
  const iFinal = robot.indexOf('items.filter(allowPublished)');
  const iWrite = robot.indexOf('writeFileSync(OUT');
  assert.ok(iDeny > 0 && iTriage > iDeny, 'candidates must be filtered before Jev triage');
  assert.ok(iFinal > 0 && iWrite > iFinal, 'items must be filtered before the file is written');
  assert.match(readFileSync(resolve(root, 'pages/index.jsx'), 'utf8'), /news\.items\.filter\(\(it\) => allowedSubject\(/);
});

test('the published brief on disk holds no refused item', () => {
  const news = JSON.parse(readFileSync(resolve(root, 'data/rwa-news.json'), 'utf8'));
  for (const it of news.items || []) assert.equal(allowPublished(it), true, `refused item in data/rwa-news.json: ${it.brief}`);
});

test('the withdrawn page is not a route and is not linked', () => {
  const home = readFileSync(resolve(root, 'pages/index.jsx'), 'utf8');
  assert.doesNotMatch(home, /href="\/pakistan/);
  assert.doesNotMatch(readFileSync(resolve(root, 'public/sitemap.xml'), 'utf8'), /\/pakistan/);
  assert.doesNotMatch(readFileSync(resolve(root, 'scripts/gen-sitemap.mjs'), 'utf8'), /\/pakistan/);
  assert.match(readFileSync(resolve(root, '.vercelignore'), 'utf8'), /^_withdrawn\/$/m);
});
