# sdd

The plugin's entry point, `/cyber-sdd:sdd` (pnpm install: `pnpm-cyber-sdd-sdd`). The Council asks for a change to a feature in prose, or edits its spec or its
code, and gets back a spec and an implementation that agree, with the purpose, the goals, and what the result does to
judge without reading the middle. A hand edit of the code goes at once to the workflow that owns the code. For the rest,
the skill reads the request as prose, asks each set's controller what the intent implies,
builds along when it is unsure and a build could help ([build-along](references/build-along.md)), asks the Council only
what an agent may not decide, and runs the workflows a lookup over their declarations lists. It
writes no statement and judges no criterion: `spec-controller` and `code-controller` hold the sets, and `implement-workflow` carries a change from the
spec to the code. It is not a router: `help`, `check`, `status`, `save`, and `resume` are the only words it
routes by.

## Research

- Record: the parent project spec's R221 and R227, which make this skill the entry point and keep it from routing by
  verb, in
  [packages/cyber-sdd/.agents/spec](https://github.com/cyberuni/cyber-sdd/tree/main/packages/cyber-sdd/.agents/spec),
  its own feature spec, the interpreter's, in
  [packages/cyber-sdd/.agents/spec/sdd](https://github.com/cyberuni/cyber-sdd/tree/main/packages/cyber-sdd/.agents/spec/sdd),
  and the design of the change workflow in
  [ADR-0038](https://github.com/cyberuni/cyber-sdd/blob/main/docs/adr/0038-sdd-v2-absorbs-sdd-v1-by-porting-the-loop-and-gates.md).
- Prior art: the `develop` workflow skill of this plugin, from which this skill took the Council's requests, and the
  `sdd` plugin's `start-mission`, the first-generation conductor.
- Change to the Intent: the request is read as prose, and the workflows to run are found by a lookup, not a verb.

## Arguments

- `help`, or no argument: the list of commands, with an example of each.
- `check [feature]` and `status [feature]`: what the scripts `sdd-check` and `sdd-status` print, pass or fail for the
  first and the recorded state for the second. Neither changes a file.
- `save [feature]` and `resume [feature]`: a redirect to `/repobuddy:checkpoint save` and `resume`. The SDD logic they
  need is this plugin's `checkpoint.extensions` reference, so the skill's description claims neither.
- `<prompt>`: any other request, read as prose: add, change, deprecate, or delete a feature; edit, review, or write its
  feature spec; implement its criteria, start it from code, fix a failing check, or derive tests.

## Evals

The cases test what the entry point sends to whom, on built-in stubs of the controllers and the `implement-workflow` workflow
(the `stubs` of a case, with its canned replies in a `stubs/` folder next to the `evals.yaml`), or on the real
controllers with only the workflow stubbed.
A few end-to-end cases, at most one per use case of the parent spec, run the real composition; each is marked
`End-to-end case` in its `evals.yaml`, so it can be run apart with `--case`. The `cyber-sdd.workflows` setting names the skill
each workflow runs as, `cyber-sdd:implement-workflow` by default.

## Scripts

`scripts/rules.mjs` serves `workflows`, `known-issues`, `changes`, `save-facts`, `stale`, `sdd-check`, and `sdd-status`, compiled from the
package's `src/` by the plugin build.
`scripts/build.mjs` runs a build-along's files (`start`, `list`, `check`, `bring`, `commit`, `clean`), so
`build-along.md` keeps only the judgment.
