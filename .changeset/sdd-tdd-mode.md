---
'cyber-sdd-2': minor
---

Add TDD mode: end a request with `TDD`, or run `/config-sdd set mode tdd`, to build one criterion at a time, red, green, refactor. A script runs the tests and commits each step, and the gate replays them. Each criterion costs 3 commits, and its test runs again at each gate that replays them, so use it where a test seen to fail first is worth that. Without either, no cycle is forced.
