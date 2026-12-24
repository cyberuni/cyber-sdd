---
"cyber-sdd-2": minor
---

`verify-urls` looks up each issue, pull request, and merge request a statement cites, and each label cited from it, such as `Q97` of `cyber-sdd#289 Q97` (cyber-sdd#303). Before, it only reported whether the repository was reached.

- A number the repository does not hold, or a label the thread does not name, fails the command.
- A thread it cannot reach is reported as unverified and never fails it: offline, private, rate-limited, or on a host other than GitHub and GitLab.
- For a private GitHub repository, or a higher rate limit, set `GH_TOKEN` or `GITHUB_TOKEN`. It is sent only to GitHub's API.
- A file or repository on GitHub or GitLab that is answered as missing no longer fails the command when its repository cannot be seen either, as a private one cannot.
