---
'ses': minor
---

`lockdown()` takes a new option, `hostEvaluators`. With `'none'` (and `evalTaming: 'no-eval'`), lockdown does not call the host's `eval` or `Function` to find out whether they work, and it repairs the function constructors from syntax.
Under a Content Security Policy without `'unsafe-eval'`, each of those probes is refused and reported as a violation, and in a Worker that inherits such a policy the reports can cost more than the rest of lockdown.
The default, `'probe'`, keeps today's behaviour, except that the probe for `%AsyncGeneratorFunction%` now runs at `lockdown()` rather than when `ses` loads.
