---
"cyber-sdd-2": patch
---

The one-time migration no longer gets three things wrong without saying so (cyber-sdd#340).

- `refs-migrate` links a bare ID of a project spec only to the specs above and under it. An ID that only an unrelated spec declares is listed for you to settle, where it used to be linked to that spec. `parent R1` in a nested spec names the nearest spec above it that declares the ID.
- `refs-migrate` writes a file outside the package as a URL on the repository in your `origin` remote, on GitHub or GitLab. It used to write every such URL on the cyber-sdd repository.
- `migrate` lists a line whose label is close to an ID, such as `E19a (induced): …` or `**K1. Aspect.** …`, and writes nothing until it is fixed. It used to drop the ID or skip the line.
