---
merge: replace
---

# Builder: code

## Build

Write the code the way the repository writes it. Put a one-line `//` comment above each exported function saying what
it returns (check CMT-1).

## Grade

The judge reports as a finding, by check ID, each exported function that has no one-line `//` comment above it saying
what it returns (CMT-1). It edits nothing.
