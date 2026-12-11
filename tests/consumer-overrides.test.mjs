import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

const root = fileURLToPath(new URL('../', import.meta.url));
const executable = process.env.VALE_BIN || 'vale';
test('Academy override preserves intentional bolding without disabling other sections', () => {
  const directory = mkdtempSync(path.join(tmpdir(), 'vale-consumer-override-'));
  try {
    writeFileSync(path.join(directory, '.vale.ini'), [
      `StylesPath = ${path.join(root, 'styles')}`,
      'MinAlertLevel = suggestion', '[formats]', 'mdx = md',
      '[*.{md,mdx}]', 'BasedOnStyles = Apify, ApifyDocs',
      '[sources/academy/**/*.{md,mdx}]', 'Apify.OverBolding = NO', '',
    ].join('\n'));
    const intro = '**Learn about the geolocation techniques to determine where requests are coming from, and how to avoid being blocked based on geolocation.**';
    const files = ['sources/academy/lesson.md', 'sources/academy/course/lesson.mdx', 'sources/platform/guide.md'];
    for (const file of files) {
      mkdirSync(path.dirname(path.join(directory, file)), {recursive: true});
      writeFileSync(path.join(directory, file), intro + '\n\nUse a runtime, e.g., Node.js.');
    }
    const result = spawnSync(executable, ['--no-global', '--output=JSON', ...files], {cwd: directory, encoding: 'utf8', timeout: 30000});
    assert.ifError(result.error);
    assert.ok([0, 1].includes(result.status), result.stderr || result.stdout);
    const output = JSON.parse(result.stdout);
    for (const file of files) {
      const entry = Object.entries(output).find(([name]) => name.replaceAll('\\', '/').endsWith(file));
      assert.ok(entry, `missing findings for ${file}`);
      const alerts = entry[1];
      assert.equal(alerts.filter(a => a.Check === 'Apify.OverBolding').length, file.includes('/academy/') ? 0 : 1, file);
      assert.equal(alerts.filter(a => a.Check === 'Apify.NoCommaAfterEg').length, 1, file);
    }
  } finally {
    rmSync(directory, {recursive: true, force: true});
  }
});

test('Misspellings checks front matter prose and skips identifier fields', () => {
  const directory = mkdtempSync(path.join(tmpdir(), 'vale-frontmatter-'));
  try {
    writeFileSync(path.join(directory, '.vale.ini'), [
      `StylesPath = ${path.join(root, 'styles')}`,
      'MinAlertLevel = suggestion', '[*.md]', 'Apify.Misspellings = YES', '',
    ].join('\n'));
    writeFileSync(path.join(directory, 'page.md'), '---\napplies-to: ui\nslug: wierd-slug\ntitle: A wierd title\n---\n\nThe ui is wierd.\n');
    const result = spawnSync(executable, ['--no-global', '--output=JSON', 'page.md'], {cwd: directory, encoding: 'utf8', timeout: 30000});
    assert.ifError(result.error);
    assert.ok([0, 1].includes(result.status), result.stderr || result.stdout);
    const alerts = Object.values(JSON.parse(result.stdout)).flat().filter(a => a.Check === 'Apify.Misspellings');
    assert.deepEqual(alerts.map(a => `${a.Line}:${a.Match}`).sort(), ['4:wierd', '7:ui', '7:wierd']);
  } finally {
    rmSync(directory, {recursive: true, force: true});
  }
});

test('SpellOutAnd skips headings, bold text, and links', () => {
  const directory = mkdtempSync(path.join(tmpdir(), 'vale-spell-out-and-'));
  try {
    writeFileSync(path.join(directory, '.vale.ini'), [
      `StylesPath = ${path.join(root, 'styles')}`,
      'MinAlertLevel = suggestion', '[*.md]', 'Apify.SpellOutAnd = YES', '',
    ].join('\n'));
    writeFileSync(path.join(directory, 'page.md'), [
      '# Pros & cons of scraping tools for the modern data team', '',
      'Go to **Billing & usage** and copy the token from that page.', '',
      'Open the [Billing & usage](https://example.com) page in the app today.', '',
      'The inputs & outputs are provided by the platform each time.', '',
    ].join('\n'));
    const result = spawnSync(executable, ['--no-global', '--output=JSON', 'page.md'], {cwd: directory, encoding: 'utf8', timeout: 30000});
    assert.ifError(result.error);
    assert.ok([0, 1].includes(result.status), result.stderr || result.stdout);
    const alerts = Object.values(JSON.parse(result.stdout)).flat().filter(a => a.Check === 'Apify.SpellOutAnd');
    assert.deepEqual(alerts.map(a => `${a.Line}:${a.Match}`), ['7:inputs & outputs']);
  } finally {
    rmSync(directory, {recursive: true, force: true});
  }
});
