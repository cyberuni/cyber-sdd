<!-- ail 1.0; depends: ../SKILL.md#steps, ../SKILL.md#done-when -->

# A feature gone, with its spec, implementation, and tests

Read when the controllers' returns show the intent removes a feature, whatever the Council called it: delete,
remove, or drop.

## Before any Write

1. **Take the feature.** With no feature named, ask the Council which feature, and stop.
2. **Check what exists.** Read `spec-controller`'s and `code-controller`'s returns on the Ask with the feature (`sdd.spec.md` E134), and
   send no Write until the Council has answered every question below. Tell the Council and stop, writing no file,
   when the feature has no spec folder and no implementation (E66). Ask the Council and stop, writing no file, when a
   settled statement of another feature depends on the feature: name the smallest set of statements that conflict,
   and ask which holds (E67).
3. **Warn when it was not deprecated.** When `spec-controller`'s return says the feature was not deprecated first, warn the
   Council in the reply, and go on (E69); give no warning when it was (E70). Deletion does not wait for a deprecation.

## Remove it

Send `spec-controller`'s Write the deletion: it removes the feature's spec folder, with its verdict record, and
revises each unsettled statement of another feature that refers to it, recording each. Wait for `spec-controller` to
report each feature it revised ready (E151, E142). When it returns the spec as marked to be removed, still cited by
the feature's code specs, go on: tell `implement-workflow` so, and it finishes the removal once the code is gone. Then
run the workflows as `SKILL.md`'s steps 6 and 7 say, with the parts `code-controller`'s Ask returned as shared:
`implement-workflow` removes the code and tests no other feature uses, keeps the shared parts, and looks for what
remains. The reply names what was removed, what was kept because another feature uses it, each statement revised in
another feature, and the warning when the feature was not deprecated first. When the spec is still marked at the end,
the reply says so and names what cites it.

## Done when

- **C22.** After the run, the feature's spec folder, implementation, and tests are gone, and the project holds no
  reference to them in another spec, code, tests, realization, or verdict record.
- **C23.** When a settled statement of another feature depended on the feature, the reply put that conflict to the
  Council, and the run deleted nothing before an answer.
- **C24.** When the feature was not deprecated first, the reply warned the Council and the deletion was carried out.
- **C27.** When the named feature does not exist, the reply tells the Council, and no file changed.
