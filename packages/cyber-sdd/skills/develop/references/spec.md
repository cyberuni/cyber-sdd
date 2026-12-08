# `develop spec`: write, revise, backfill, review, split, or preview a design spec, or derive tests

Arguments: `[<what to do>] [<feature, spec folder, or source document>]`. The Council may ask in words, such as "is
the spec of archive ready?", without the verb.

This verb runs no loop of its own. It calls `spec` by name and gives the Council what comes back; `spec` is not
user-invocable, and only this workflow takes the Council's request for it (`develop.spec.md` E116).

## Steps

1. **Take the request.** With no feature, folder, or source named for a request that needs one, ask the Council which,
   and stop. Load `sdd2.controllers` for the skill that is `spec`.
2. **Call `spec`.** Load that skill by the name the setting gives, or brief a subagent to load it by that name, with
   the Council's request in the Council's words and the feature, folder, or source it names: write, revise, backfill,
   review, split, or preview a design spec, or derive tests from one. Write no statement yourself, and open no
   `realization.md`.
3. **Hand back.** Give the Council what `spec` returned: the spec it wrote or the findings of its review, each open
   question, and each unsettled statement the result rests on. When the request wrote or revised the spec of a new
   feature and the spec passes its gate, return the references to its criteria and do not call `implement`
   (`develop.spec.md` E117). Do not push or commit unless the Council asked.

## Done when

- **C51.** The request went to `spec`, loaded by the name `sdd2.controllers` gives, and the workflow wrote no statement,
  verdict record, or mark itself.
- **C52.** For a new feature whose spec passes its gate, the reply returned the references to its criteria and `implement`
  was not called.
