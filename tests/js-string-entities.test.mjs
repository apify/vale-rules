import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const cases = JSON.parse(readFileSync(new URL('./js-string-entities.test.json', import.meta.url), 'utf8'));
const rule = readFileSync(path.join(root, 'styles/ApifyUI/HTMLEntities.yml'), 'utf8');

function readSwapMap(source) {
  const block = source.split(/^swap:\s*$/m)[1];
  assert.ok(block, 'HTMLEntities rule must define a swap table');
  const map = new Map();
  for (const match of block.matchAll(/^\s*'(&(?:apos|quot);)'\s*:\s*(["'])(.*?)\2\s*$/gm)) {
    map.set(match[1], match[3]);
  }
  return map;
}

function findEntitiesInJsStrings(source, replacements) {
  const found = [];
  let i = 0;
  const advance = () => i++;

  while (i < source.length) {
    if (source.startsWith('//', i)) {
      while (i < source.length && source[i] !== '\n') advance();
      continue;
    }
    if (source.startsWith('/*', i)) {
      i += 2;
      while (i < source.length && !source.startsWith('*/', i)) advance();
      if (i < source.length) i += 2;
      continue;
    }

    const quote = source[i];
    if (quote !== "'" && quote !== '"' && quote !== '`') { advance(); continue; }
    advance();
    const contentStart = i;
    let escaped = false;
    while (i < source.length && (escaped || source[i] !== quote)) {
      if (escaped) escaped = false;
      else if (source[i] === '\\') escaped = true;
      advance();
    }
    const contentEnd = i;
    if (i < source.length) advance();
    const content = source.slice(contentStart, contentEnd);

    for (const [entity, replacement] of replacements) {
      let offset = content.indexOf(entity);
      while (offset !== -1) {
        const sourceOffset = contentStart + offset;
        const before = source.slice(0, sourceOffset);
        const lastNewline = before.lastIndexOf('\n');
        found.push({
          entity,
          replacement,
          line: before.split('\n').length,
          column: sourceOffset - lastNewline,
        });
        offset = content.indexOf(entity, offset + entity.length);
      }
    }
  }
  return found.sort((a, b) => a.line - b.line || a.column - b.column);
}

// Vale extracts comments from code files; it does not lint JavaScript string literals.
// This supplemental harness exercises the entity substitutions against source strings.
const replacements = readSwapMap(rule);
assert.deepEqual([...replacements], [['&apos;', "'"], ['&quot;', '"']]);

for (const fixture of cases) {
  test(fixture.name, () => {
    const actual = findEntitiesInJsStrings(fixture.input, replacements);
    assert.deepEqual(actual.map(match => match.entity), fixture.want ? [fixture.want] : []);
    if (fixture.want) {
      assert.equal(actual[0].line, fixture.line);
      assert.equal(actual[0].column, fixture.column);
      assert.equal(actual[0].replacement, fixture.replacement);
    }
  });
}
