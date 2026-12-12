---
"cyber-sdd-2": patch
---

The plugin manifest `plugin.json` now follows the Agent Plugins schema: `displayName` moves under `harnesses.claude-code`, and the `skills` field, which the schema does not allow, is dropped. `claude-code` is declared as a vendor, so `plugin build` now generates `.claude-plugin/plugin.json` from it, and the Claude Code manifest carries the display name.
