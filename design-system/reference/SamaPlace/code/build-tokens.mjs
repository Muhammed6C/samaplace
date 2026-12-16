#!/usr/bin/env node
// SamaPlace — génère les jetons pour le code à partir de tokens.json (la seule source).
//   node build-tokens.mjs [chemin/vers/tokens.json]
// Écrit, à côté de ce script :
//   samaplace.theme.css      → thème Tailwind CSS v4 (@theme), importé par samaplace.css
//   flutter/sp_tokens.dart   → les mêmes valeurs pour l'application Flutter
// Ne modifiez jamais ces deux fichiers à la main : changez tokens.json, puis relancez ce script.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const src = resolve(process.argv[2] ?? join(here, '..', 'tokens.json'));
const t = JSON.parse(readFileSync(src, 'utf8'));
const theme = t.color.themes[0].id;

const val = (tok) => (typeof tok.value === 'string' ? tok.value : tok.value[theme]);
const px = (v) => parseFloat(String(v));
const rem = (v) => {
  const s = String(v).trim();
  if (s.endsWith('rem') || s.endsWith('em') || s.endsWith('%')) return s;
  const n = px(s);
  return n >= 9999 ? 'calc(infinity * 1px)' : `${+(n / 16).toFixed(4)}rem`;
};
const alias = (v) => (/^\{(.+)\}$/.exec(v) || [])[1];
const header = (c) => `${c} SamaPlace — généré depuis tokens.json par build-tokens.mjs. Ne pas modifier à la main.`;

// ---------- Tailwind CSS v4 ----------
const css = [];
css.push(`/*${header('')} */`);
css.push('@theme static {');
css.push('  /* La palette, les tailles de texte, les rayons et les ombres par défaut de Tailwind sont retirés :');
css.push('     seuls les jetons SamaPlace existent, pour que tous les écrans restent cohérents. */');
css.push('  --color-*: initial;', '  --font-*: initial;', '  --text-*: initial;', '  --radius-*: initial;', '  --shadow-*: initial;', '');
for (const [k, stack] of Object.entries(t.type.families)) css.push(`  --font-${k}: ${stack};`);
css.push('  --font-mono: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;', '');
for (const tok of t.color.tokens) {
  const v = val(tok);
  const a = alias(v);
  css.push(`  --${tok.name}: ${a ? `var(--${a})` : v};`);
}
css.push('');
for (const g of t.type.groups) {
  for (const s of g.styles) {
    css.push(`  --text-${s.name}: ${rem(s.fontSize)};`);
    css.push(`  --text-${s.name}--line-height: ${rem(s.lineHeight)};`);
    css.push(`  --text-${s.name}--font-weight: ${s.fontWeight};`);
    if (s.letterSpacing) css.push(`  --text-${s.name}--letter-spacing: ${s.letterSpacing};`);
  }
}
css.push('');
for (const tok of t.spacing.tokens) {
  if (/^spacing-\d+$/.test(tok.name)) continue; // les pas numériques viennent de --spacing (p-4 = 4 × 4 px)
  css.push(`  --${tok.name}: ${rem(tok.value)};`);
}
css.push('');
for (const tok of t.radius.tokens) css.push(`  --${tok.name}: ${rem(tok.value)};`);
css.push('');
for (const tok of t.shadow.tokens) css.push(`  --${tok.name}: ${val(tok)};`);
css.push('}', '');
writeFileSync(join(here, 'samaplace.theme.css'), css.join('\n'));

// ---------- Flutter ----------
const camel = (s) => s.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());
const hex = (v) => 'Color(0xFF' + v.replace('#', '').toUpperCase() + ')';
const dart = [];
dart.push(`// ${header('').trim()}`);
dart.push("import 'dart:ui' show FontFeature;", "import 'package:flutter/material.dart';", '');
dart.push('/// Couleurs : échelles puis rôles. Dans les écrans, utilisez les rôles (primaire, fond, encre…).');
dart.push('class SpCouleurs {', '  SpCouleurs._();');
for (const tok of t.color.tokens) {
  const name = camel(tok.name.replace(/^color-/, ''));
  const v = val(tok);
  const a = alias(v);
  dart.push(`  static const ${name} = ${a ? camel(a.replace(/^color-/, '')) : hex(v)};`);
}
dart.push('}', '');
dart.push('/// Espacements et tailles tactiles, en pixels logiques.');
dart.push('class SpEspaces {', '  SpEspaces._();');
for (const tok of t.spacing.tokens) {
  const rest = tok.name.replace(/^spacing-?/, '');
  const name = rest === '' ? 'base' : /^\d+$/.test(rest) ? 'e' + rest : camel(rest);
  dart.push(`  static const ${name} = ${px(tok.value).toFixed(1)};`);
}
dart.push('}', '');
dart.push('/// Rayons des coins, en pixels logiques.');
dart.push('class SpRayons {', '  SpRayons._();');
for (const tok of t.radius.tokens) dart.push(`  static const ${camel(tok.name.replace(/^radius-/, ''))} = ${px(tok.value) >= 9999 ? '999.0' : px(tok.value).toFixed(1)};`);
dart.push('}', '');
dart.push('/// Ombres douces, teintées de bleu roi.');
dart.push('class SpOmbres {', '  SpOmbres._();');
for (const tok of t.shadow.tokens) {
  const m = /(-?[\d.]+)(?:px)?\s+(-?[\d.]+)(?:px)?\s+([\d.]+)(?:px)?\s+rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)/.exec(val(tok));
  const [, x, y, blur, r, g, b, a] = m;
  const argb = [Math.round(+a * 255), +r, +g, +b].map((n) => n.toString(16).padStart(2, '0').toUpperCase()).join('');
  dart.push(`  static const ${camel(tok.name.replace(/^shadow-/, ''))} = [BoxShadow(color: Color(0x${argb}), offset: Offset(${+x}, ${+y}), blurRadius: ${+blur})];`);
}
dart.push('}', '');
dart.push("/// Styles de texte. La police 'PlusJakartaSans' est déclarée dans pubspec.yaml (fichiers dans fonts/).");
dart.push('class SpTextes {', '  SpTextes._();');
for (const g of t.type.groups) {
  for (const s of g.styles) {
    const fs = px(s.fontSize), lh = px(s.lineHeight);
    const ls = s.letterSpacing ? `, letterSpacing: ${+(parseFloat(s.letterSpacing) * fs).toFixed(2)}` : '';
    const feat = /montant/.test(s.name) ? ", fontFeatures: [FontFeature.tabularFigures()]" : '';
    dart.push(`  static const ${camel(s.name)} = TextStyle(fontFamily: 'PlusJakartaSans', fontSize: ${fs}, height: ${+(lh / fs).toFixed(4)}, fontWeight: FontWeight.w${s.fontWeight}${ls}${feat});`);
  }
}
dart.push('}', '');
mkdirSync(join(here, 'flutter'), { recursive: true });
writeFileSync(join(here, 'flutter', 'sp_tokens.dart'), dart.join('\n'));

console.log('OK : samaplace.theme.css et flutter/sp_tokens.dart régénérés depuis', src);
