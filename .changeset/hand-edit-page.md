---
"cyber-sdd": minor
---

A hand edit of the code is carried into the spec by one agent, which follows one page, `references/hand-edit.md` of `implement-workflow`. `/cyber-sdd:sdd I edited src/archive.js by hand. Make the spec follow.` goes there at once. The agent compares the edit with the spec, writes what follows from it with its tests, asks you only about what you decided or what nobody seems to need, and has one other agent look at the result. No controller is called, no gate runs, and no verdict is written. What a question is about stays as it is until you answer. The new `rules.mjs edits <feature>` lists the commits of its code that no spec says yet, and the specs to compare them with, so an older edit is carried too. Code built along while its spec was written is no hand edit, and still goes through `code-controller`.
