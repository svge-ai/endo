// Run by hostEvaluators-refused.test.js in a Node that refuses to evaluate
// strings (--disallow-code-generation-from-strings), as under a strict
// Content Security Policy. Prints what each function constructor does after
// lockdown.
import '../index.js';

const arm = process.argv[2];
if (arm === 'refused-then-none') {
  let refused = '';
  try {
    lockdown({ hostEvaluators: 'none' });
  } catch (error) {
    refused = /** @type {Error} */ (error).message;
  }
  console.log(JSON.stringify({ refused }));
}
lockdown(
  arm === 'probe'
    ? { evalTaming: 'no-eval' }
    : { evalTaming: 'no-eval', hostEvaluators: 'none' },
);
/* eslint-disable no-empty-function, func-names */
const kinds = [
  function () {},
  function* () {},
  async function () {},
  async function* () {},
];
/* eslint-enable no-empty-function, func-names */
const constructors = kinds.map(f => {
  try {
    f.constructor('return 1');
    return 'callable';
  } catch (error) {
    return /** @type {Error} */ (error).name;
  }
});
console.log(JSON.stringify({ constructors }));
