<!-- ail 0.1; depends: ../SKILL.md#steps, ../SKILL.md#done-when -->

# Spec work: write, revise, backfill, review, split, or preview a spec

Read when the intent is work on a spec itself, as in "is the spec of archive ready?" or "write the spec
for the archive command". Deriving tests from a spec writes tests, and each set carries its own tests (parent R241), so it is not spec
work: run `implement-workflow` for it.

Spec work runs no workflow. It calls `spec-controller` by name and gives the Council what comes back; `spec-controller` is not
user-invocable, and the entry point takes the Council's request for it (`sdd.spec.md` E116).

## Steps

1. **Take the request.** With no feature, folder, or source named for a request that needs one, ask the Council which,
   call nothing, and stop (`sdd.spec.md` E121). Load `cyber-sdd.controllers` for the skill that is `spec-controller`.
2. **Call `spec-controller`.** Load that skill by the name the setting gives, or brief a subagent to load it by that name, with
   the Council's request in the Council's words and the feature, folder, or source it names: write, revise, backfill,
   review, split, or preview a spec. Send the request as `Ask:` and the Council's words as `Write:`. Call `spec-controller`
   only, never `code-controller`: spec-only work implies nothing for the implementation set (`sdd.spec.md` E134). Write no
   statement yourself, and open no `realization.md`.
3. **Run the questions.** `spec-controller` asks the Council nothing: it returns, once, the questions that are protected or that it is
   not confident of. When a return
   holds questions, ask the Council each one, in the order `spec-controller` returned them, with its recommendation and sign, and stop for the answers
   (`sdd.spec.md` E122). Send the answers to `spec-controller` in the next call, in the Council's words, and take its next
   return the same way, until a return holds none (E123). Answer none yourself.
4. **Hand back.** Give the Council what `spec-controller` returned: the spec it wrote or the findings of its review, and each
   unsettled statement the result rests on. When the request wrote or revised the spec of a new
   feature, send `Ready:` once its draft is complete, as `SKILL.md`'s step 6 says, and let it decide what follows: when it returns the spec ready, find and run the workflows that
   read the spec as `SKILL.md` steps 6 and 7 say, with the references to its criteria (`sdd.spec.md` E117); when not
   ready, give the Council the reasons it returned and run no workflow (E138). A review or a preview that changed no spec text sends no `Ready:`. Do not push or commit unless the Council asked.

## Done when

- **C83.** An answer the Council gave during a review went to `spec-controller` word for word, with where it said it and
  that it answers the review, and the reply counted no rounds and claimed no new count of them.
- **C51.** The request went to `spec-controller`, loaded by the name `cyber-sdd.controllers` gives, and the entry point wrote no statement,
  verdict record, or mark itself.
- **C52.** For a new feature whose spec is ready, the workflows that read the spec ran with the references to its
  criteria, and none ran before the `Ready:` call returned the spec ready.
- **C65.** For a new feature whose spec is not ready, the reply gave the Council the reasons `spec-controller` returned, and no
  workflow ran.
- **C58.** A request that named no feature, folder, or source it needed called no controller, and the reply asked
  the Council which.
- **C59.** Each open question `spec-controller` returned was put to the Council and none was answered by the entry point; the
  Council's answers went to `spec-controller` in the next call, in the Council's words.
