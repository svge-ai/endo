import test from 'ava';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const child = fileURLToPath(
  new URL('_hostEvaluators-child.js', import.meta.url),
);
const run = arm =>
  execFileSync(
    process.execPath,
    ['--disallow-code-generation-from-strings', child, arm],
    { encoding: 'utf8' },
  )
    .trim()
    .split('\n')
    .map(line => JSON.parse(line));

test('where the host refuses strings, the default leaves the refusing constructors alone', t => {
  const [{ constructors }] = run('probe');
  t.deepEqual(constructors, [
    'EvalError',
    'EvalError',
    'EvalError',
    'EvalError',
  ]);
});

test('where the host refuses strings, hostEvaluators none repairs them all without evaluating', t => {
  const [{ constructors }] = run('none');
  t.deepEqual(constructors, [
    'TypeError',
    'TypeError',
    'TypeError',
    'TypeError',
  ]);
});

test('hostEvaluators none without no-eval is refused, and lockdown can still be done', t => {
  const [{ refused }, { constructors }] = run('refused-then-none');
  t.regex(refused, /hostEvaluators 'none' needs evalTaming 'no-eval'/);
  t.deepEqual(constructors, [
    'TypeError',
    'TypeError',
    'TypeError',
    'TypeError',
  ]);
});
