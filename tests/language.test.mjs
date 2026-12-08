import { test } from 'node:test';
import assert from 'node:assert/strict';
import ts from 'typescript';
import { readFileSync, readdirSync } from 'node:fs';
import { resolveLanguage } from '../src/i18n/language.ts';
import { catalogs } from '../src/i18n/messages.ts';

for (const locale of ['de', 'de-DE', 'de-AT', 'de-CH', 'DE-de']) test(`German detection: ${locale}`, () => assert.equal(resolveLanguage(null, locale), 'de'));
for (const locale of ['en', 'en-US', 'en-GB', 'fr-FR', 'ja-JP', '', 'invalid']) test(`English or fallback: ${locale}`, () => assert.equal(resolveLanguage(null, locale), 'en'));
test('valid saved choices override browser preferences; invalid values are ignored', () => {
  assert.equal(resolveLanguage('en', 'de-DE'), 'en');
  assert.equal(resolveLanguage('de', 'en-US'), 'de');
  assert.equal(resolveLanguage('fr', 'de-AT'), 'de');
});
test('catalogs have identical nonempty keys and German copy remains the original', () => {
  assert.deepEqual(Object.keys(catalogs.de), Object.keys(catalogs.en));
  for (const [key, value] of Object.entries(catalogs.de)) {
    assert.equal(value, key);
    assert.ok(catalogs.en[key]?.trim(), key);
  }
});
test('all project, chat and tech stack content has a central translation', () => {
  const properties = new Set(['title', 'shortDescription', 'question', 'answer', 'ctaLabel', 'description']);
  const arrays = new Set(['responsibilities', 'features', 'skills']);
  for (const file of ['projects', 'aboutChat', 'techStack']) {
    const source = ts.createSourceFile(file, readFileSync(`src/data/${file}.ts`, 'utf8'), ts.ScriptTarget.Latest, true);
    function visit(node) {
      if (ts.isStringLiteral(node)) {
        const p = node.parent;
        if (ts.isPropertyAssignment(p) && properties.has(p.name.getText(source)) || ts.isArrayLiteralExpression(p) && ts.isPropertyAssignment(p.parent) && arrays.has(p.parent.name.getText(source))) {
          assert.ok(Object.hasOwn(catalogs.en, node.text), `${file}: ${node.text}`);
        }
      }
      ts.forEachChild(node, visit);
    }
    visit(source);
  }
});
test('all component source text and accessibility literals are localized', () => {
  for (const file of readdirSync('src/components', { recursive: true }).filter(x => x.endsWith('.tsx'))) {
    const source = ts.createSourceFile(file, readFileSync(`src/components/${file}`, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    function visit(node) {
      if (ts.isJsxText(node)) assert.ok(!/[a-zA-ZäöüÄÖÜß]/.test(node.text) || /^(DE|EN)$/.test(node.text.trim()), `${file}: ${node.text.trim()}`);
      if (ts.isJsxAttribute(node) && ['aria-label', 'aria-roledescription', 'alt', 'title'].includes(node.name.getText(source)) && node.initializer && ts.isStringLiteral(node.initializer)) assert.equal(node.initializer.text, '', `${file}: ${node.getText(source)}`);
      ts.forEachChild(node, visit);
    }
    visit(source);
  }
});
test('asset references match filesystem casing exactly for Linux deployment', () => {
  const assets = new Set(readdirSync('src/assets', { recursive: true }).map(x => x.replaceAll('\\', '/')));
  for (const file of readdirSync('src', { recursive: true }).filter(x => /\.(tsx?|css)$/.test(x))) {
    const source = readFileSync(`src/${file}`, 'utf8');
    for (const [, asset] of source.matchAll(/(?:\.\.\/)+assets\/([^"')]+)/g)) if (!asset.includes('*')) assert.ok(assets.has(asset), `${file}: ${asset}`);
  }
});
