<!-- ail 1.0; depends: ../SKILL.md#what-goes-back-to-the-caller, ../SKILL.md#the-loop, ../SKILL.md#done-when, gate.md -->

# A feature whose spec was removed

Read when the caller runs this workflow after `spec-controller` removed a deleted feature's spec, or left it marked to be removed
because the feature's code specs still cite it, with the parts `code-controller`'s Ask returned as shared.

## The loop for a deletion

1. **Remove the implementation.** Send `code-controller`'s Write the deletion, with the shared parts: it removes the code and
   tests no other feature uses, keeps the shared parts, updates the code that referred to what it removed, and removes
   the feature's `realization.md` and its own verdict record with it (`implement-workflow.spec.md` E68, E73).
2. **Reconcile both rungs** as `SKILL.md` says. Reconcile the changed code of other features as a change of the code,
   without asking the Council (E72). The entry point's `spec-controller` Write already revised the unsettled statements of other
   features that depended on the feature: revise none, and keep for the hand-off each statement the request that
   started this run says the entry point revised (E71).
3. **Look for what remains.** Run `node <this skill's folder>/scripts/rules.mjs leftovers <feature> --file <removed
   path>... --in spec,code,test,document` (`src/delete/leftovers.spec.md`), with each path `code-controller` reported
   as removed. It lists each line that still names the feature or a removed file, by kind, and each path that should
   be gone and is not, and exits 1 until none remains. It reads no `realization.md` for you, and never open one (E17).
   Judge each hit of the bare name: it may be the word and not the feature. Send each remaining reference to the
   controller whose set holds it, and run it again until none remains (E74). A spec folder of the feature under
   `stillExists` was left marked: once `code-controller` has removed what cites it, send `spec-controller`'s Write the
   deletion again, which finishes it. `code-controller` searches the realizations and verdict records itself.
4. **Run `code-controller` and carry the verdicts up** for the criteria of the other features the change touched (E75). A failure
   already there at the change's base is reported apart. **Review across features and hand off** as `SKILL.md` says.
   The hand-off names what was removed, what was kept because another feature uses it, and each statement the entry
   point revised in another feature, as the request that started this run gives them.

## Done when

- **C22.** After the run, the feature's implementation and tests are gone, and the project holds no reference to them
  in another spec, code, tests, realization, or verdict record.
- **C25.** When another feature's code used part of the feature's implementation, that part and its tests remain, and
  the rest is gone.
- **C26.** When only unsettled statements or code of another feature depended on the feature, the run revised no
  statement itself, reconciled the code without asking the Council, and the hand-off lists each statement the entry
  point revised, as the request that started the run gives them.
