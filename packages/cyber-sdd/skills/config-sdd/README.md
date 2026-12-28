# config-sdd

Shows or changes the settings of the SDD workflow for a repository or a user, such as the Oracle's and the
Architect's own instructions or how many rounds of a spec's review may fail, and hands back the setting as it now composes. It does not set up SDD in a repository
for the first time; that is `init-sdd`.

## Research

- Quick: the settings are references composed by the `reference` skill of `cyber-agentkit`, whose `customize` writes
  the repository or user tier. This skill names the SDD settings and routes to it rather than writing the files
  itself. Prior art: the `sdd` plugin's `manage-*` skills, which the verb rule of
  [cyber-agentkit#341](https://github.com/cyber-uni/cyber-agentkit/issues/341) renames to `config-<x>`.
- Change to the Intent: none.
