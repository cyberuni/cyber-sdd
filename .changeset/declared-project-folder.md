---
"cyber-sdd": minor
---

A repository can now keep its project spec in one of its folders, such as a vault with no `package.json`. Declare it in `.agents/cyber-sdd/project.json` at the repository root, as `{ "root": "apex" }`. SDD's commands then find `apex/.agents/spec/` from anywhere in the repository. A repository with no such file is unchanged.
