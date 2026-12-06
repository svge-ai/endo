import test from 'ava';

// `ses` keeps the host's `eval` from when it loads, so a counting stand-in put
// in place first sees every call that lockdown makes to it.
// eslint-disable-next-line no-eval
const hostEval = globalThis.eval;
let evalCalls = 0;
// eslint-disable-next-line no-eval
globalThis.eval = function countingEval(source) {
  evalCalls += 1;
  return hostEval(source);
};
await import('../index.js');

lockdown({ evalTaming: 'no-eval', hostEvaluators: 'none' });

test('hostEvaluators none: lockdown never calls the host eval', t => {
  t.is(evalCalls, 0);
});

test('hostEvaluators none: the function constructors are repaired', t => {
  /* eslint-disable no-empty-function, func-names */
  const kinds = [
    function () {},
    function* () {},
    async function () {},
    async function* () {},
  ];
  /* eslint-enable no-empty-function, func-names */
  for (const f of kinds) {
    t.throws(() => f.constructor('return 1'), { instanceOf: TypeError });
  }
});

test('hostEvaluators none: eval refuses, as with no-eval alone', t => {
  // eslint-disable-next-line no-eval
  t.throws(() => eval('1 + 1'));
});
