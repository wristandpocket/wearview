import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { transformWithOxc } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const translationsPath = path.join(rootDir, 'src', 'i18n', 'translations.ts');

const source = fs.readFileSync(translationsPath, 'utf8');
const transpiled = await transformWithOxc(source, translationsPath, {
  lang: 'ts',
  target: 'es2022',
});

// Convert ESM exports to CJS for vm execution
const cjsCode = transpiled.code
  .replace(/export\s+const\s+/g, 'exports.')
  .replace(/export\s*\{([^}]+)\}\s*;?/g, (_, list) =>
    list
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean)
      .map((item) => {
        const [orig, alias] = item.split(/\s+as\s+/);
        const key = (alias || orig).trim();
        return `exports.${key} = ${orig.trim()};`;
      })
      .join('\n'),
  );

const moduleObj = { exports: {} };
const context = vm.createContext({
  module: moduleObj,
  exports: moduleObj.exports,
});
vm.runInContext(cjsCode, context, { filename: 'translations.ts' });

const { TRANSLATIONS, SUPPORTED_LOCALES } = moduleObj.exports;

const EXPECTED_LOCALES = ['en', 'uk', 'pl', 'ru', 'ko'];
const UKRAINIAN_CYRILLIC_RE = /[єіїґЄІЇҐ]/;
const PLACEHOLDER_RE = /\{([a-zA-Z0-9_]+)\}/g;

function extractPlaceholders(str) {
  const found = new Set();
  for (const match of str.matchAll(PLACEHOLDER_RE)) {
    found.add(match[1]);
  }
  return [...found].sort();
}

const errors = [];

if (!TRANSLATIONS || typeof TRANSLATIONS !== 'object') {
  errors.push('TRANSLATIONS export not found in src/i18n/translations.ts');
} else {
  for (const loc of EXPECTED_LOCALES) {
    if (!TRANSLATIONS[loc] || typeof TRANSLATIONS[loc] !== 'object') {
      errors.push(`Missing locale dictionary: ${loc}`);
    }
  }

  if (Array.isArray(SUPPORTED_LOCALES)) {
    for (const loc of EXPECTED_LOCALES) {
      if (!SUPPORTED_LOCALES.includes(loc)) {
        errors.push(`Locale "${loc}" missing from SUPPORTED_LOCALES`);
      }
    }
  }

  const baseKeys = Object.keys(TRANSLATIONS.en || {});
  if (baseKeys.length === 0) {
    errors.push('Base locale "en" has no keys');
  }

  for (const loc of EXPECTED_LOCALES) {
    const dict = TRANSLATIONS[loc];
    if (!dict) continue;
    const keys = Object.keys(dict);

    for (const k of baseKeys) {
      if (!(k in dict)) {
        errors.push(`[${loc}] Missing key: ${k}`);
      } else if (typeof dict[k] !== 'string' || dict[k].trim() === '') {
        errors.push(`[${loc}] Empty or non-string value for key: ${k}`);
      } else if (loc !== 'en') {
        const expectedVars = extractPlaceholders(TRANSLATIONS.en[k]);
        const actualVars = extractPlaceholders(dict[k]);
        if (JSON.stringify(expectedVars) !== JSON.stringify(actualVars)) {
          errors.push(
            `[${loc}] Placeholder mismatch for "${k}": expected [${expectedVars.join(', ')}], got [${actualVars.join(', ')}]`,
          );
        }
      }
    }

    for (const k of keys) {
      if (!baseKeys.includes(k)) {
        errors.push(`[${loc}] Extra key not in "en": ${k}`);
      }
      if (loc !== 'uk' && typeof dict[k] === 'string' && UKRAINIAN_CYRILLIC_RE.test(dict[k])) {
        errors.push(`[${loc}] Ukrainian Cyrillic leak in key "${k}": ${dict[k]}`);
      }
    }
  }
}

if (errors.length > 0) {
  console.error(`i18n check failed with ${errors.length} error(s):`);
  for (const err of errors) {
    console.error(` - ${err}`);
  }
  process.exit(1);
}

const keyCount = Object.keys(TRANSLATIONS.en).length;
console.log(`i18n check passed: ${EXPECTED_LOCALES.length} locales (${EXPECTED_LOCALES.join(', ')}), ${keyCount} keys each, 0 leaks.`);
