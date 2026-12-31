<!-- ail 0.1; depends: ../SKILL.md#what-goes-back-to-the-caller, ../SKILL.md#the-loop, ../SKILL.md#done-when, gate.md -->

# Implement criteria, start a feature from its code, fix a failing check, or derive tests

Read when the caller runs this workflow for criteria to implement, a feature to start from its existing code, a
failing check, or a spec to derive tests from. The caller already asked the Council for what the request left out
(`sdd.spec.md` E124, E125).

## The loop for the code route

1. **Implement criteria.** For criteria to implement, a project criterion the Council names included, call `code-controller`'s
   Write with the references, then Reconcile on the code it changed, then **Run `code-controller`** and **Carry the verdicts
   up** as `SKILL.md` says, over the touched project criteria. Send the statements Reconcile derived to `spec-controller` for
   placement (`implement-workflow.spec.md` E118). With a `Built along: <files>` line, send it with the Write, and
   Reconcile those files too.
2. **Start from code.** The caller passes what `code-controller`'s Reconcile derived from the existing code. Send it to
   `spec-controller` in one `Reconcile:`, saying the feature starts from its code; it places the statements as derived.
   Return the purpose and goals to the caller for the Council (E119), and send its answer to `spec-controller`'s Write.
   Then send `Ready:`, and once the spec is ready call `code-controller`'s Write with the references to its criteria,
   saying the feature starts from its existing code, so it writes the code specs and the realization and changes no
   code. Call no Reconcile on the code. Then **Run `code-controller`** and **Carry the verdicts up** as step 1 does. Report
   each criterion the code does not meet to the caller for the Council, and fix none (E160).
3. **Fix a failing check.** For a failure found after a hand-off, first check which side is wrong when the check traces to code that contradicts a settled statement: the code is wrong by default, the report names the evidence checked and the verdict with its confidence, and only evidence that shows the settled statement wrong sends the failure to the caller for the Council (E139). Then call `code-controller`'s Write of the fix, then Reconcile, send
   the statements it induces up through `spec-controller`, then run the gate as step 1 does (E120).
4. **Derive tests.** For tests to derive from a spec, send `code-controller` a Write that asks it to derive them, with the
   references to the criteria; `code-controller` writes them as its Derive tests part says. Send each criterion it returns as
   unable to become a test to `spec-controller`'s Write, and return to the caller each change to an existing test it returned
   for the owner. Then run the gate as step 1 does. Write no test yourself (E137).
5. **When the gate fails,** follow [gate](gate.md): route the failure by its evidence to `spec-controller`, the caller for the
   Council, or `code-controller`; send the Council's `known-issue` mark, with its reason, to the controller that owns the verdict
   record; count the revisions, rethink after two, and stop after four (E126 to E128, E161).
6. **Review across features and hand off** as `SKILL.md` says. The hand-off names what changed, each verdict, and each
   purpose or goal derived from code and awaiting the Council.

## Done when

- **C53.** Criteria to implement ran `code-controller`'s Write, then Reconcile, then the gate, none skipped after Write, and
  each statement Reconcile derived went to `spec-controller`, with none written by the workflow; files built along went
  with the Write and were reconciled.
- **C54.** A feature started from existing code had what `code-controller` derived placed by `spec-controller`, the purpose
  and goals returned for the Council, and the spec recorded ready, then ran `code-controller`'s Write and the gate, with
  no Reconcile and no code changed, and each criterion the code does not meet was reported for the Council, not fixed.
- **C55.** A failing check was fixed through `code-controller`'s Write, Reconcile, and gate, and the fix's statements went up
  through `spec-controller`.
- **C57.** A gate that failed in the code route was routed by its evidence to `spec-controller`, the Council, or `code-controller`; a
  criterion was marked `known-issue` only where the Council marked it, by the controller that owns the verdict
  record; and after four revisions left the same failure, the run revised nothing more and returned the failure with
  the failing lines for the Council.
- **C64.** Tests derived from a spec were written by `code-controller` on a Write from the workflow, which wrote no test itself
  and sent `spec-controller` no Write asking for tests, and the gate ran after them.
- **C90.** With `cyber-sdd.controllers` naming a skill that is not installed, neither controller was called, and the name was
  returned.
