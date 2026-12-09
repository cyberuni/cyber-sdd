# A feature whose spec was removed

Read when the caller runs this workflow after `spec` removed a deleted feature's spec, with the parts `code`'s Ask
returned as shared.

## The loop for a deletion

1. **Remove the implementation.** Send `code`'s Write the deletion, with the shared parts: it removes the code and
   tests no other feature uses, keeps the shared parts, updates the code that referred to what it removed, and removes
   the feature's `realization.md` and its own verdict record with it (`implement.spec.md` E68, E73).
2. **Reconcile both rungs** as `SKILL.md` says. Reconcile the changed code of other features as a change of the code,
   and the revised statements of other features through `spec`, without asking the Council (E71, E72).
3. **Look for what remains.** Run `node <this skill's folder>/scripts/rules.mjs leftovers <feature> --file <removed
   path>... --in spec,code,test,document` (`src/delete/leftovers.spec.md`), with each path `code` reported as removed.
   It lists each line that still names the feature or a removed file, by kind, and each path that should be gone and
   is not, and exits 1 until none remains. It reads no `realization.md` for you, and never open one (E17). Judge each
   hit of the bare name: it may be the word and not the feature. Send each remaining reference to the controller whose
   set holds it, and run it again until none remains (E74). `code` searches the realizations and verdict records
   itself.
4. **Run `code` and carry the verdicts up** for the criteria of the other features the change touched (E75). A failure
   already there at the change's base is reported apart. **Review across features and hand off** as `SKILL.md` says.
   The hand-off names what was removed, what was kept because another feature uses it, and each statement revised in
   another feature.

## Done when

- **C22.** After the run, the feature's implementation and tests are gone, and the project holds no reference to them
  in another spec, code, tests, realization, or verdict record.
- **C25.** When another feature's code used part of the feature's implementation, that part and its tests remain, and
  the rest is gone.
- **C26.** When only unsettled statements or code of another feature depended on the feature, the run revised them
  without asking the Council, and the hand-off lists each revised statement.
