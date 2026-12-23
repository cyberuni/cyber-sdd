---
"cyber-sdd-2": patch
---

`rules.mjs validate` finds the project of a code spec in a repository with no `package.json`, so a correct `implements` entry is no longer reported as leaving the project. The gate refuses a criterion recorded as having no check when a test or an eval case covers it, and names that file.
