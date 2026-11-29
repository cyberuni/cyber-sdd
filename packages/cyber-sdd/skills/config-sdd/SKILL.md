---
name: config-sdd
description: "Shows or changes how the SDD workflow behaves in this repository or for you alone. Configure SDD, add the Oracle's or the Architect's own instructions for the feature gates, change how explore builds, or show the current SDD settings, as in \"/config-sdd add our layering rules for the Architect\" or \"/config-sdd show\"."
argument-hint: "[show | <setting> <change>]"
metadata:
  references: "sdd2.oracle sdd2.architect sdd2.explore-method research.method"
---

# Config SDD

Each setting is a reference the SDD skills load by name, so a repository or a user can add to it or replace it.

## Settings

| Setting | What it changes | Loaded by |
| --- | --- | --- |
| `sdd2.oracle` | what a change is checked against for the product's purpose | `feature`: explore and both gates |
| `sdd2.architect` | what a change is checked against for the architecture | `feature`: explore and both gates |
| `sdd2.explore-method` | when and how explore builds while it writes the spec | `feature`: explore |
| `research.method` | how a spec's idea, feasibility, and prior art are researched | `spec`: write |

## Steps

1. **Show.** When the request names no change, or says `show`, load the `reference` skill of `cyber-agentkit` and
   run its `where` for each setting. Report, per setting, the tier that answers it and its file, then stop.
2. **Pick the setting.** Match the request to one row of the table. When it fits none, or two, list the table and
   ask which, and stop.
3. **Pick the scope.** Write to the repository tier, shared with everyone working in it, unless the request says the
   change is for the user alone; then write to the user tier.
4. **Customize.** Follow the `reference` skill's `customize` for that setting, at that scope, with the request as the
   change. Add to the default instructions unless the request says to replace them.
5. **Confirm.** Load the setting with the `reference` skill, and show the user the composed result and the file
   written. Commit the file as the repository's conventions say.

## Done when

Before reporting done, check each of these against the result. Report any that fails.

- **C1.** A `show` changed no file, and the reply names, for each setting in the table, the tier and file that answer
  it.
- **C2.** A change wrote one file, in the repository tier unless the request asked for the user tier, and the
  setting loaded afterwards includes the change.
- **C3.** Unless the request asked to replace them, the setting loaded afterwards still includes its default
  instructions.
- **C4.** A request for a setting not in the table wrote no file, and the reply lists the settings.
