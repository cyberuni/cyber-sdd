# SDD

A project stays true to the Council's intent. (assumed)

> Placeholder, from the settled design of this workflow. Each child is reached by its own skill; there is no router.

| Child | Skill | Loop |
| --- | --- | --- |
| [feature](feature/README.md) | `/feature` | the overall workflow: the Council's change to a feature |
| [spec](spec/README.md) | `/spec` | the statements, used by feature and run on its own |
| [implement](implement/README.md) | `/implement` | the implementation, used by feature and run on its own |
| [steer](steer/README.md) | `/steer` | the Oracle's: which features the product has |
| [hone](hone/README.md) | `/hone` | the Architect's: the architecture |
| [init](init/README.md) | `/init-sdd` | sets a repository up for SDD, at a different time from the loops |
| [config](config/README.md) | `/config-sdd` | changes the plugin's settings, across every skill |

How each skill is named is recorded in the skills' functional spec, `skills/skills.spec.md`.

## Goals

IDs are shared with the children, so the parent's start after the ones the children already use.

- G11 (approved, the Council): the Council states a change in its own words, without naming which statement or
  level it touches, and each part of it reaches the level it belongs to.

## Criteria

Every child that takes the Council's words meets these.

- R1 (approved, G11): each part of the Council's words is placed by what it is:

  | The words are | Placed as | State |
  | --- | --- | --- |
  | a goal | the purpose or a goal | directed, or tentative when hedged |
  | a done check | a criterion | directed, or tentative when hedged |
  | the proof of a done check | how that criterion is verified | directed, or tentative when hedged |
  | a constraint | a non-goal or a criterion | directed, or tentative when hedged |
  | what the Council knows or thinks is the cause | context for the work | tentative |
  | a method | the implementation | tentative |

  When the words could be either intent or a statement of the middle, they are placed as intent.
- R2 (tentative: "I assume", G11): a question from the Council starts an exchange with the Council to find the
  answer. Statements and the implementation change only from the Council's answer, placed by R1.
- R3 (tentative, G11): each statement placed from the Council's words cites those words as its source (Q56).
- R4 (approved, G11): placing a part starts the reconcile both ways: the levels below it and the implementation
  follow it, and the levels above it are checked against it.
- R5 (approved, G11): the result the Council judges lists each criterion placed from the Council's words, with its
  verdict, beside the purpose and the goals.

## Open questions

- Q56: how far does R3's citing go? O29: quote the Council's words in full, always. O30: keep only the words that
  decided the state, such as a hedge ("likely") or a firm "must". O31: a pointer to where the words are, such as the
  commit, issue, or session record, plus the words that decided the state. O32: any of these, chosen by a setting.
  Recommended: O31.
