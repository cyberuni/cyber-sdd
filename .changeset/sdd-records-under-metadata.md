---
"cyber-sdd-2": minor
---

**Breaking:** a spec file declares its short names in the instruction language's own keys, one line under `metadata` for each entry, instead of three top-level records:

```yaml
metadata:
  ail: "1.0"
  ail.implements.spec: ../.agents/spec/README.md
  ail.imports.cyber-sdd: https://github.com/cyberuni/cyber-sdd
```

- `sources:` is gone: its entries are imports. A key of either record works in every reference list, `sdd.decided-by` included, and a file or repository is declared once per file.
- A key begins with a letter. A command that would derive a key beginning with a digit refuses, and you give the key.
- `check-spec` reports a record in the old form, and a key declared twice in one record, which used to hide every entry of the file.
- `check-spec` reports an `ail.implements.<key>` entry that names a file that is no spec file, such as the code. Move it to the imports with `rules.mjs entry move`.
- `entry add` takes `implements` or `imports`, and `entry key` is gone.

Migrate every spec file of a project at once, all or nothing:

```sh
node <spec-controller's folder>/scripts/rules.mjs migrate --records --dry-run
node <spec-controller's folder>/scripts/rules.mjs migrate --records [--key <key>=<new key>]...
```

Entries of a file that name the same file or repository become one entry, an `implements` one when any of them was, and the citations follow. A file that still carries `<!-- ail 1.0 -->` above its first heading is opted in by `metadata.ail` instead. An entry whose key begins with a digit needs a new key: without `--key` the command changes nothing and lists each one. It asks you to run `refs-migrate` first when a file still cites its parent in the older `parent R1` form.
