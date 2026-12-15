import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

function read(file) {
  return fs.readFileSync(path.join(ROOT, file), 'utf8');
}

function exists(file) {
  return fs.existsSync(path.join(ROOT, file));
}

const GUIDES = [
  'docs/launch-checklist.md',
  'docs/promo-calendar.md',
  'docs/review-request-tracker.md',
  'docs/pricing-worksheet.md'
];

const PRINT = [
  'docs/print/launch-checklist.html',
  'docs/print/promo-calendar.html',
  'docs/print/review-request-tracker.html',
  'docs/print/pricing-worksheet.html'
];

test('all expected files exist', () => {
  for (const file of ['README.md', 'LICENSE', 'idea.md', ...GUIDES, ...PRINT, 'assets/style.css']) {
    assert.ok(exists(file), `missing file: ${file}`);
  }
});

test('README has Usage section with copy-paste commands', () => {
  const readme = read('README.md');
  assert.ok(/^## Usage/m.test(readme), 'README missing Usage section');
  assert.ok(/open docs\/print\/launch-checklist\.html/.test(readme), 'README missing copy-paste command');
});

test('README credits Asdale Dynamics, LLC', () => {
  assert.ok(/Asdale Dynamics, LLC/.test(read('README.md')));
});

test('LICENSE copyright line is exact', () => {
  const license = read('LICENSE');
  assert.ok(license.includes('Copyright (c) 2026 Asdale Dynamics, LLC'));
});

test('no stubs, TODOs, or placeholders in kit files', () => {
  for (const file of [...GUIDES, ...PRINT, 'README.md']) {
    const content = read(file);
    assert.ok(!/TODO|FIXME|PLACEHOLDER|Lorem ipsum|XXX/.test(content), `stub content in ${file}`);
  }
});

test('each HTML has document structure and links to shared CSS', () => {
  for (const file of PRINT) {
    const html = read(file);
    assert.ok(/<!DOCTYPE html>/.test(html), `${file}: missing doctype`);
    assert.ok(/<html[^>]*>/.test(html), `${file}: missing html`);
    assert.ok(/<head>/.test(html) && /<body>/.test(html), `${file}: missing head/body`);
    assert.ok(/<title>/.test(html), `${file}: missing title`);
    assert.ok(/<link rel="stylesheet" href="\.\.\/\.\.\/assets\/style\.css">/.test(html), `${file}: missing shared CSS link`);
    assert.ok(fs.existsSync(path.resolve(path.dirname(path.join(ROOT, file)), '../../assets/style.css')), `${file}: CSS target missing`);
  }
});

test('each HTML is fillable (inputs, checkboxes, or selects)', () => {
  for (const file of PRINT) {
    const html = read(file);
    assert.ok(/<input|<select|<textarea/.test(html), `${file}: no fillable controls`);
  }
});

test('each HTML has an About section crediting Asdale Dynamics, LLC', () => {
  for (const file of PRINT) {
    const html = read(file);
    assert.ok(/Asdale Dynamics, LLC/.test(html), `${file}: missing credit`);
  }
});

test('markdown guides contain required sections', () => {
  assert.ok(/# KDP Book Launch Checklist/.test(read('docs/launch-checklist.md')));
  assert.ok(/# KDP Book Promo Calendar/.test(read('docs/promo-calendar.md')));
  assert.ok(/# KDP Review Request Tracker/.test(read('docs/review-request-tracker.md')));
  assert.ok(/# KDP Pricing Worksheet/.test(read('docs/pricing-worksheet.md')));
});

test('combined markdown guide word count exceeds 3000 words', () => {
  let words = 0;
  for (const file of GUIDES) {
    const text = read(file)
      .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1') // flatten markdown links
      .replace(/#{1,6}\s+/g, '')
      .replace(/[`*_~#>|-]+/g, ' ')
      .replace(/\s+/g, ' ');
    words += text.trim().split(' ').filter(Boolean).length;
  }
  assert.ok(words >= 3000, `guide word count is ${words}, need at least 3000`);
});

test('all local asset references in HTML resolve to existing files', () => {
  const linkRe = /(?:href|src)="([^"]+)"/g;
  for (const file of PRINT) {
    const html = read(file);
    let match;
    while ((match = linkRe.exec(html)) !== null) {
      const href = match[1];
      if (href.startsWith('http') || href.startsWith('#')) continue;
      const resolved = path.resolve(path.dirname(path.join(ROOT, file)), href);
      assert.ok(fs.existsSync(resolved), `${file}: broken local link ${href}`);
    }
  }
});

test('no .github/workflows files present', () => {
  assert.ok(!fs.existsSync(path.join(ROOT, '.github', 'workflows')));
});
