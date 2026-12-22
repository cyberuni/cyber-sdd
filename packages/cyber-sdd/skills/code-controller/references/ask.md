<!-- ail 1.0; depends: ../SKILL.md#done-when -->

# Ask

<!-- ail id: ask -->

Change nothing, whatever the intent.

- **A feature to delete** (code-controller.spec.md E1 to E3): return the feature's code and tests, each part of that code
  another feature also uses, and each place in other features' code, tests, or documents that refers to the feature.
- **Any other intent** (E144): return the code pieces and tests it touches, and whether the code already does what it
  asks. For a feature with no spec, those are the feature's code and tests. Induce nothing: that is Reconcile's.

## Done when

- **C5.** On Ask with a feature to delete, the reply gave the feature's code and tests, each part another feature also
  uses, and each reference to the feature in other features' code, tests, or documents, and nothing changed.
- **C26.** On an Ask about any intent but a deletion, the reply named the code pieces and tests it touches and said
  whether the code already does what it asks, and nothing changed.
