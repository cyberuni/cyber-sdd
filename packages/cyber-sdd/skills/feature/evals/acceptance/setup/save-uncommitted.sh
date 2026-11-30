#!/bin/sh
# Setup of case save-uncommitted: runs in the run's folder before the model starts. Two uncommitted changes of different units: the code and the README.
set -e
g() { git -c user.name=setup -c user.email=setup@example.com "$@"; }
git tag base
d="$(git rev-parse --path-format=absolute --git-common-dir)/repobuddy/checkpoints"
mkdir -p "$d"
echo '// wip: boundary check' >> src/stale.js
echo 'Draft notes.' >> README.md
