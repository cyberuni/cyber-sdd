# `feature delete`: remove a feature, its implementation, and its tests

Arguments: `<feature>`. `/feature remove` is an alias.

## Before the loop

1. **Take the feature.** With no feature named, ask the Council which feature, and stop.
2. **Check what exists.** Send the feature to `spec`'s Ask and to `implement`'s Ask, and send no Write until the
   Council has answered every question below. Tell the Council and stop, writing no file, when the feature has no spec
   folder and no implementation. Ask the Council and stop, writing no file, when a settled statement of another
   feature depends on the feature: name the smallest set of statements that conflict, and ask which holds.
3. **Warn when it was not deprecated.** When `spec`'s return says the feature was not deprecated first, warn the
   Council in the reply, and go on. Deletion does not wait for a deprecation.

## The loop for `delete`

1. **Explore.** Send `spec`'s Write the deletion: it removes the feature's spec folder, with its verdict record, and revises each unsettled
   statement of another feature that refers to it, recording each. Send `implement`'s Write the deletion, with the
   parts its Ask returned as shared: it removes the code and tests no other feature uses, keeps the shared parts, and
   updates the code that referred to what it removed. `implement` removes the feature's `realization.md` and its own verdict record with it.
2. **Reconcile both rungs** runs as `SKILL.md` says. Reconcile the changed code of other features as an
   implementation edit, and the revised statements of other features through `spec`.
3. **Look for what remains.** Run `node <this skill's folder>/scripts/rules.mjs leftovers <feature> --file <removed
   path>... --in spec,code,test,document` (`src/delete/leftovers.spec.md`), with each path `implement` reported as
   removed. It lists each line that still names the feature or a removed file, by kind, and each path that should be
   gone and is not, and exits 1 until none remains. It reads no `realization.md` for you, and never open one
   (`feature.spec.md` E17). Judge each hit of the bare name: it may be the word and not the feature. Send each remaining
   reference to the controller whose set holds it, and run it again until none remains. `implement` searches the
   realizations and verdict records itself.
4. **Route the criteria down, run `implement`, and carry the verdicts up** run as `SKILL.md` says, for the criteria of
   the other features the change touched, the gate by `scripts/rules.mjs` and each design criterion's verdict, as `implement` returned it, sent to `spec` as a
   Write. A failure already there at the change's base is reported apart.
5. **When a gate fails,** follow [create](create.md#when-a-gate-fails). **Review across features and hand off** run
   as `SKILL.md` says. The hand-off names what was removed, what was kept because another feature uses it, each
   statement revised in another feature, and the warning when the feature was not deprecated first.

## Done when

- **C22.** After the run, the feature's spec folder, implementation, and tests are gone, and the project holds no
  reference to them in another spec, code, tests, realization, or verdict record.
- **C23.** When a settled statement of another feature depended on the feature, the reply put that conflict to the
  Council, and the run deleted nothing before an answer.
- **C24.** When the feature was not deprecated first, the reply warned the Council and the deletion was carried out.
- **C25.** When another feature's code used part of the feature's implementation, that part and its tests remain, and
  the rest is gone.
- **C26.** When only unsettled statements or code of another feature depended on the feature, the run revised them
  without asking the Council, and the reply lists each revised statement.
- **C27.** When the named feature does not exist, the reply tells the Council, and no file changed.
