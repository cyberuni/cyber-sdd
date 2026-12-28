---
name: config-sdd
description: "Shows or changes how the SDD plugin behaves in this repository or for you alone. Configure SDD, add the Oracle's or the Architect's own instructions, change how explore builds or which model does the writing, set a value such as `flakyReruns`, or show the current SDD settings, as in \"/config-sdd add our layering rules for the Architect\" or \"/config-sdd show\"."
argument-hint: "[show | <setting> <change>]"
metadata:
  ail: "0.1"
  ail.depends: "#settings, #value-settings, #steps, #done-when"
  references: "cyber-sdd.oracle cyber-sdd.architect cyber-sdd.explore-method cyber-sdd.delegation cyber-sdd.builder.code cyber-sdd.builder.code.test cyber-sdd.builder.agent.skill cyber-sdd.builder.agent.test cyber-sdd.controllers cyber-sdd.workflows research.method"
---

# Config SDD

A setting that is instructions is a reference the SDD plugin's skills load by name, so a repository or a user can add
to it or replace it. A setting that is a value, such as a number or a flag, is a key in a config file. A setting
applies to every skill that reads it, not to one skill.

## Settings

<!-- ail depends: ref:cyber-sdd.oracle, ref:cyber-sdd.architect, ref:cyber-sdd.explore-method, ref:cyber-sdd.delegation, ref:cyber-sdd.builder.code, ref:cyber-sdd.builder.code.test, ref:cyber-sdd.builder.agent.skill, ref:cyber-sdd.builder.agent.test, ref:cyber-sdd.controllers, ref:cyber-sdd.workflows, ref:research.method -->

| Setting | What it changes | Loaded by |
| --- | --- | --- |
| `cyber-sdd.oracle` | what the workflow reviews every touched feature against for the product's purpose, and what a controller checks its changes and questions against for need in its artifact set | the workflow (`implement-workflow`), and each controller (`spec-controller`, `code-controller`) |
| `cyber-sdd.architect` | what each rung a change touches is checked against for the architecture | the workflow skills, writing and gates |
| `cyber-sdd.delegation` | which steps run on a subagent, and on which model | the entry point (`sdd`) and the workflow (`implement-workflow`) |
| `cyber-sdd.explore-method` | when and how explore builds while it writes the spec | the entry point (`sdd`), explore |
| `cyber-sdd.builder.code` | how the Builder writes code, and by path how each part of the repository is built | `code-controller`: write |
| `cyber-sdd.builder.code.test` | how the Builder writes the code's tests | `code-controller`: write |
| `cyber-sdd.builder.agent.skill` | how the Builder builds or changes an agent skill in the implementation | `code-controller`: write |
| `cyber-sdd.builder.agent.test` | how the Builder writes a skill's evals; by default it follows `cyber-sdd.builder.agent.skill` | `code-controller`: write |
| `cyber-sdd.controllers` | the skill that is the spec controller and the one that is the implementation controller, by name | the entry point (`sdd`) and the workflow (`implement-workflow`) |
| `cyber-sdd.workflows` | the skill each workflow the lookup lists runs as, by name | the entry point (`sdd`) |
| `research.method` | how a spec's idea, feasibility, and prior art are researched | `spec-controller`: write |

## Value settings

Each value setting is a key of a JSON object in a config file. The first file that sets a key answers it:

1. `.agents/cyber-sdd/config.json` in the repository
2. `~/.agents/cyber-sdd/config.json` for the user
3. the default in this table

| Key | What it changes | Default | Read by |
| --- | --- | --- | --- |
| `flakyReruns` | how many times in a row a `flaky` criterion's check runs on its own, each passing, before it leaves `flaky`; a whole number of at least 1 | 5 | `code-controller`: gate |
| `specReviewRounds` | how many rounds of a spec's review may fail before what is left goes to the Council, with a rethink after each second one; a whole number of at least 1; a review already open keeps the number it began with | 6 | `spec-controller`: review and readiness |
| `mode` | `tdd` builds every change red, green, refactor, one criterion at a time, and the gate replays the steps; `default` forces no cycle | `default` | `implement-workflow`, and the gate script |

## Steps

<!-- ail depends: #settings, #value-settings -->

1. **Show.** When the request names no change, or says `show`, load the `reference` skill of `cyber-agentkit` and
   run its `where` for each setting. Report, per setting, the tier that answers it and its file. For each value
   setting, run `node <this skill's folder>/scripts/rules.mjs config get <key>` and report its `value` and the `source` that answered it
   (`repo`, `user`, or `default`). When a script warns that a file is under an old name, report it with its new name.
   Then stop.
2. **Pick the setting.** Match the request to one row of the two tables. When it fits none, or two, list the tables
   and ask which, and stop. For a value setting, go to step 6.
3. **Pick the scope.** Write to the repository tier, shared with everyone working in it, unless the request says the
   change is for the user alone; then write to the user tier.
4. **Customize.** Follow the `reference` skill's `customize` for that setting, at that scope, with the request as the
   change. Add to the default instructions unless the request says to replace them.
5. **Confirm.** Load the setting with the `reference` skill, and show the user the composed result and the file
   written. Commit the file as the repository's conventions say.
6. **Change a value.** Pick the scope as in step 3: the repository's file, or the user's when the request says the
   change is for the user alone. Run `node <this skill's folder>/scripts/rules.mjs config set <key> <value>`, adding `--user` for the user's
   file. It writes the key, creating the file when it is missing and keeping every other key. A value the table
   rules out, such as a `flakyReruns` or a `specReviewRounds` below 1, exits nonzero with a reason and writes nothing: say why, and stop. Then
   run `config get <key>`, show the value and the file that answers it, and commit the file as the repository's
   conventions say.

## Done when

Before reporting done, check each of these against the result. Report any that fails.

- **C1.** A `show` changed no file, and the reply names, for each setting in the table, the tier and file that answer
  it.
- **C2.** A change wrote one file, in the repository tier unless the request asked for the user tier, and the
  setting loaded afterwards includes the change.
- **C3.** Unless the request asked to replace them, the setting loaded afterwards still includes its default
  instructions.
- **C4.** A request for a setting not in the table wrote no file, and the reply lists the settings.
- **C5.** A `show` reported each value setting's value and the config file that answered it, or the default.
- **C6.** A change to a value setting wrote that key to the repository's `.agents/cyber-sdd/config.json` unless the
  request asked for the user alone, kept every other key in that file, and the value read afterwards is the new one.
- **C7.** A value the table rules out wrote no file, and the reply said why.
- **C8.** A `show` and a change of a value setting read and wrote the value through `scripts/rules.mjs config`, not by
  reading or editing the config file by hand.
