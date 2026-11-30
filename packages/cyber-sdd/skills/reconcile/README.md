# reconcile

Brings a change to one consistent state: the Council's words placed as statements, the statements and the
implementation agreeing, and each conflict repaired or sent to the Council. `feature`, `spec`, and `implement` load
it by name; it is not reached by a user request. It is a placeholder: its procedure is specified and not yet built.

## Research

- Record: its functional spec, `reconcile.spec.md` in this folder, and the outcomes it serves in the parent design
  spec,
  [packages/cyber-sdd/.agents/spec](https://github.com/cyberuni/cyber-sdd/tree/main/packages/cyber-sdd/.agents/spec).
- Prior art: v1's conductor ran the reconcile inside its mission loop (`start-mission`); here it is one component
  shared by the three skills that change a feature, so its procedure is tested once.
