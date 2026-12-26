---
"cyber-sdd-2": minor
---

When review rounds on a project spec keep finding how the thing works inside, the rethink before the third round now moves those statements to the code spec instead of patching the project spec again. A settled statement moves only with your approval, and the next round's judge looks for an outcome moved out by mistake. At the four-round stop each finding is labeled as an outcome or as mechanics.

`rules.mjs` gains `hold` and `release`, which keep a moved statement in `for-code.md` until a code spec holds it. `record round` now takes `--sort` with a rethink, and `--outcome` or `--mechanics` in place of `--finding` after it.
