<!-- ail 1.0; depends: ref:cyber-sdd.oracle, ref:cyber-sdd.architect -->

# The need check

Read for every call of `code-controller` that makes a change or returns a question for the Council. Load `cyber-sdd.oracle`
with the `reference` skill of `cyber-agentkit`, passing this skill's folder as the default; when it cannot be loaded,
read `cyber-sdd.oracle.default.md` in this folder. Its need check is the Oracle's bar for this controller; `cyber-sdd.architect`
is its bar for structure, and neither stands in for the other (parent R304).

1. **Its own changes.** Apply the need check to each change as you make it, against the implementation set: what does
   it serve, which criterion, use case, or words of the Council? With no answer, do not make it. When its only evidence
   is a defect, fix the defect instead. When it is one case of a more general rule, change at the rule.
2. **Its questions.** Before you return a question for the Council, start a subagent that did not write it. Brief it to
   read this file and `cyber-sdd.oracle`, and to apply the Oracle's need check to the question alone, with the criteria and
   code it concerns. A question that fails is dropped, or reworded and read again, and never returned. A question
   about one case of a rule is reworded to ask about the rule. Where the question is dropped, the defect is fixed in
   this controller, and does not go back through the workflow as reconcile work (parent R303).
3. **No subagent.** When none can be started, do not apply the check to your own question and return it as read:
   return it marked not read cold, so the Council knows (parent R248).
