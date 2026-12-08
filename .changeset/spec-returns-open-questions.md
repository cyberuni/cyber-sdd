---
"cyber-sdd-2": minor
---

When `develop` calls `spec` to write or preview a design spec, `spec` no longer grills the Council section by section: it returns each section's open questions to its caller. `/develop spec` asks the Council those questions and sends the answers back in its next call to `spec`.
