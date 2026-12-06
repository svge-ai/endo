# This fork

This repository is a fork of [endojs/endo](https://github.com/endojs/endo). It has two long-lived branches:

- `master` mirrors upstream's `master` untouched. It carries no commit of ours and is only ever fast-forwarded from
  endojs/endo, by `.github/workflows/svge-sync-upstream-main.yml` (daily, or by hand). Upstream's workflows are disabled
  on this fork; only the sync runs.
- `svge-main`, the default branch, is upstream's `master` at `28589aefb` plus the change below, as small commits on top.
  Projects that use this fork pin a commit on `svge-main`.

A change offered upstream goes in a pull request from a topic branch cut from upstream's `master`.

## The change

**feat(ses): a `hostEvaluators` lockdown option.** Before it tames anything, `lockdown()` calls the host's `eval` and
`Function` to find out whether they work, and `ses` makes one such call when it loads, to reach
`%AsyncGeneratorFunction%`. Under a Content Security Policy without `'unsafe-eval'`, each of those four calls is refused,
and the browser builds a violation report for each one. In a Worker that inherits such a policy, the reports cost more
than the rest of lockdown: in Chromium, lockdown and loading `ses` together took 95 ms under the policy and 34 ms
without it.

With `lockdown({ evalTaming: 'no-eval', hostEvaluators: 'none' })`:

- lockdown makes none of the calls;
- the probe for `%AsyncGeneratorFunction%` runs at lockdown rather than at load, and with `'none'` it takes the syntax;
- the four function constructors are repaired from syntax, so they throw whether or not the host's would have.

Measured in the same Worker under the same policy, the two together took 35 ms. `'none'` needs `evalTaming: 'no-eval'`,
and lockdown refuses any other `evalTaming` before it changes anything. The default, `'probe'`, behaves as upstream's,
except that the async generator probe runs at lockdown. The option, its tests and its documentation are in one commit:
`packages/ses/src/{commons,lockdown,tame-function-constructors,get-anonymous-intrinsics}.js`, `packages/ses/types.d.ts`,
`packages/ses/test/hostEvaluators-*.test.js`, `docs/lockdown.md` and a changeset.

It hasn't been offered upstream yet.

## Releases of ses

`.github/workflows/svge-ses-release.yml`, run by hand with a full commit sha on `svge-main` whose workflows are
`svge-main`'s own (in practice its head: GitHub refuses a release whose target changes a workflow file relative to the
default branch, unless the token may edit workflows, which a workflow's own token never may), builds `packages/ses` at that
sha, runs its tests and lint, and attaches the packed tarball (`yarn pack`, version `<upstream version>-svge.<sha12>`)
to a release tagged `ses-v<that version>`, with its sha512 (npm's integrity) and sha256. A release is never replaced.
The build runs in a job with no permissions and install scripts off; a second job, which runs nothing from the
repository, checks the tarball's name, version and digests and only then creates the release. (The workflow was first
added as `svge-release-ses.yml`; a run of that first version was left queued while Actions was off, so that file is gone
and the workflow kept disabled, and releases come from `svge-ses-release.yml`, a new workflow id.)
A project depends on the tarball's URL and records its sha512 in its lockfile. The upstream sync never makes a release:
a new one follows a decision to move the pin.

| Release | Built from | sha512 |
|---|---|---|
| [ses-v2.3.0-svge.f72ea80d9342](https://github.com/svge-ai/endo/releases/tag/ses-v2.3.0-svge.f72ea80d9342) | `f72ea80d93422f01f88860cc374e4aa39e71e366` | `sha512-pncrbwEQ+cCTB1XI6PkYzkiJYZ9QkLRQNw38wKTvqAIWfB7dFvWLc3Lme40Hy32AbqQit0aJORkhXWctP6/gxg==` |

## Following upstream

`.github/workflows/svge-upstream-ses.yml` runs every Monday (or by hand). When upstream's `master` has changed
`packages/ses`, or the three packages it depends on, since the commit `svge-main` sits on, it replays `svge-main`'s
commits onto upstream's head, builds, tests and lints ses there, and fails, so the run is red with the commits and the
results: a rebase to do. It is green when nothing has moved. It holds no token, runs with no permissions and install
scripts off, and changes nothing.

## What the workflows here may hold

Only our three workflows run on this fork: the sync, the ses release and the upstream ses check. Upstream's own
workflows are disabled in this repository's Actions settings. This repository holds no secrets, and the release job uses
no cache. Adding a secret, a cache, or another workflow is something to review first: the build and the upstream check
run upstream's code, and the release job's token can write.

## Moving to a later upstream point

```sh
git remote add upstream https://github.com/endojs/endo.git   # once
git fetch upstream --tags
git switch svge-main
git rebase <new upstream commit>
corepack yarn install --immutable
cd packages/ses && corepack yarn test && corepack yarn lint && corepack yarn build
```

A rebase that rewrites `svge-main` tags its old head first (for example `svge-2026-12-06`).

The licence is upstream's (Apache-2.0); each package keeps its own `LICENSE`.
