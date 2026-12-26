<!-- ail 1.0; depends: ../SKILL.md#done-when -->

# `/cyber-sdd:sdd status`: show where each feature stands

Arguments: `[<feature>]`. With none, every feature is shown. Change no file, and call no other skill.

1. Run `node <this skill's folder>/scripts/rules.mjs sdd-status [<feature>]` from the project. A name that is no feature is
   refused: give the Council the features it names, and stop.
2. Give the Council, for each feature, only what it printed:
   - whether the spec is ready, which is what its record says, with what the record says next;
   - the verdicts out of date, as a count and their criteria;
   - the open questions, each by ID with its text;
   - apart from them, the questions that end `It is assumed.`, which ask the Council to confirm what was assumed. Never
     say these block readiness;
   - the questions kept open, and the assumed statements by ID;
   - the statements held for a code spec, which `code-controller`'s Write takes at the feature's next implementation, or nothing while it is deprecated;
   - each record it could not read.
3. Judge nothing anew, and run no check or repair unless the Council asks.

## Done when

- **C75.** The reply gave each feature's readiness, verdicts out of date, open questions, assumed statements, and held statements as
  `sdd-status` printed them.
- **C76.** The questions ending `It is assumed.` were listed apart from the open ones, and not said to block readiness.
- **C77.** No file changed, and no controller or workflow was called.
