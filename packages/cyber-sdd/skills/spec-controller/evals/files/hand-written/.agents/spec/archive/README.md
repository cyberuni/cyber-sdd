# Archive stale branches

## Overview

A maintainer can archive every branch untouched for 90 days in one step, so the branch list shows live work only.

## Who

The maintainer wants a branch list that shows only recent work.

## Flows

### Archiving

The maintainer asks to archive stale branches. Every branch untouched for 90 days is archived and the others are left
alone. If nothing is stale they are told so.

## Requirements

- After archiving, no branch untouched for 90 days is in the branch list, and every other branch still is.
- When no branch is stale, archiving changes no branch and reports that none was stale.
- An archived branch can be restored with the commits it had.

## Out of scope

- Deleting a branch's commits.
