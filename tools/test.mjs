import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const vale = process.env.VALE_BIN || 'vale';
const versionResult = spawnSync(vale, ['--version'], {cwd: root, encoding: 'utf8'});
if (versionResult.error) throw versionResult.error;
if (versionResult.status !== 0) {
  process.stderr.write(versionResult.stderr || 'Could not read the Vale version.\n');
  process.exit(versionResult.status || 1);
}

const version = versionResult.stdout.match(/\b(\d+)\.(\d+)\.(\d+)\b/);
if (!version) throw new Error(`Could not parse Vale version: ${versionResult.stdout}`);
const valeVersion = version.slice(1).map(Number);
function compareVersion(a, b) {
  for (let index = 0; index < Math.max(a.length, b.length); index++) {
    const difference = (a[index] || 0) - (b[index] || 0);
    if (difference !== 0) return difference;
  }
  return 0;
}
if (compareVersion(valeVersion, [3, 22, 0]) < 0) {
  throw new Error(`Vale 3.22.0 or later is required; found ${version[0]}.`);
}

function run(label, executable, args) {
  console.log(`\n== ${label} ==`);
  const result = spawnSync(executable, args, {cwd: root, stdio: 'inherit'});
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status || 1);
}

const runStaticChecks = process.env.TEST_STATIC_CHECKS !== 'false';
if (runStaticChecks) {
  run('Generated terminology check', process.execPath, ['tools/build-generic-terms.mjs', '--check']);
  run('Supplemental JavaScript string cases', process.execPath, ['--test', 'tests/js-string-entities.test.mjs']);
}

if (compareVersion(valeVersion, [3, 24, 0]) >= 0) {
  run('Native rule cases', vale, ['--no-global', '--config=tests/.vale.ini', 'test', 'tests/rules.test.yml']);
  for (const audience of ['docs', 'ui', 'content']) {
    run(`${audience} audience cases`, vale, [
      '--no-global', `--config=tests/audiences/${audience}/.vale.ini`, 'test',
      `tests/audiences/${audience}/scope.test.yml`,
    ]);
  }
} else {
  console.log(`\n== Native Vale tests skipped on ${version[0]} ==`);
  console.log('The full native suite requires Vale 3.24.0 or later; compatibility fixtures still run below.');
}

run('Compatibility, actions, package, and consumer tests', process.execPath, [
  '--test',
  'tests/compatibility.test.mjs',
  'tests/actions.test.mjs',
  'tests/package.test.mjs',
  'tests/consumer-overrides.test.mjs',
]);

if (runStaticChecks) {
  run('Dedicated rule coverage report', process.execPath, ['tools/report-test-coverage.mjs']);
}
