import test from 'ava';

// The control for hostEvaluators-none.test.js: by default lockdown does call
// the host's `eval`, and the counting stand-in sees it.
// eslint-disable-next-line no-eval
const hostEval = globalThis.eval;
let evalCalls = 0;
// eslint-disable-next-line no-eval
globalThis.eval = function countingEval(source) {
  evalCalls += 1;
  return hostEval(source);
};
await import('../index.js');

lockdown({ evalTaming: 'no-eval' });

test('hostEvaluators probe (the default): lockdown calls the host eval', t => {
  t.true(evalCalls > 0);
});
