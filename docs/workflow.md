# Workflow

How changes move from an idea to `main`. The issue plan is in [issue-plan.md](issue-plan.md), and the issues on GitHub are the source of truth.

## Issues

- Every change starts as an issue, and every pull request closes one.
- An issue that needs more than a few days of work is split.
- Issues use one of the templates: feature, content or decision.
- An issue that cannot be finished from code alone (it needs facts, approval or an account from me) carries `needs-input`. An issue waiting on another one or on an outside answer carries `blocked`.

## Branches

Branches are named after the issue they work on:

```
POR-<issue number>_<short-name>
```

`POR` stands for "portfolio". The short name is a few lowercase words, joined by hyphens. Examples:

- `POR-1_setup`
- `POR-21_case-study-page`
- `POR-24_case-study-a`

One branch per issue. Branches start from an up-to-date `main`.

Nothing is committed or pushed on `main` directly: changes reach it through a pull request. The hooks in `.githooks/` refuse a commit on `main`, merge commits included, and a push to it. They work once `git config core.hooksPath .githooks` has been run in the clone. GitHub cannot enforce this on a private repository on the Free plan, so `git commit --no-verify` and `git push --no-verify` still get through. Once the repository is public, branch protection requires the CI checks on `main` ([launch](launch.md)).

## Commits

Commits follow [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>: <short summary>
```

| Type | Use |
| --- | --- |
| `feat` | A new page, component, action or behavior |
| `fix` | A bug fix |
| `docs` | Documentation only |
| `content` | Copy and case studies (a project addition to the standard types) |
| `chore` | Tooling, setup, housekeeping |
| `ci` | Workflows |
| `perf` | Performance work |
| `test` | Automated tests |
| `refactor` | A code change that changes no behavior |

The summary is in English, in the imperative, and has no final period: `feat: add the case study page`.

## Code conventions

The code should explain itself.

- **JSDoc on every function**, exported or not: a one-sentence summary, `@param` for each parameter, `@returns` unless it returns nothing, and `@throws` where it can throw. Types stay in the TypeScript signature. In tests, named helpers are documented, and the callbacks of `describe` and `it` are not. ESLint fails on a missing block or an undocumented parameter.
- **Comments only when they are needed**, to explain a reason the code cannot show. A comment never repeats what the code says.
- **Names that describe themselves.** No single-letter identifiers, type parameters included: `FieldName`, not `K`.
- **Small functions** that do one thing. A long function is split into named steps.

## Pull requests

- The description starts with `Closes #<issue number>`, so merging closes the issue.
- A pull request stays small enough to review in one sitting.
- It fills in the template: areas affected, a preview link, mobile and desktop screenshots for anything visible, and the checklist.
- Every visible change is checked at 320px, 768px and 1280px wide, in English and French.
- CI must pass before merging.

## Merging

Pull requests are squash merged. The pull request title becomes the commit on `main`, so it follows the commit format above and ends with the issue number:

```
feat: add the case study page (#21)
```

`main` then reads like a changelog: one commit per issue. The branch is deleted after the merge.

## Decisions

A choice with real alternatives gets a `decision` issue and a short record in [decisions/](decisions/). The pull request that adds the record closes the issue. See [decisions/README.md](decisions/README.md).

## Language

The site is available in English and French. Issues, pull requests, commits and documentation are written in English. Only the French site content is in French.
