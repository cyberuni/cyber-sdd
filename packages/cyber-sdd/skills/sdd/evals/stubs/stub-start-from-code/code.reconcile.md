Derived from src/archive.js, nothing changed:
- purpose (derived), for the Council: merged branches move out of the live list without being lost.
- **G1** (derived), for the Council: a merged branch can still be found under `archive/`.
- criterion (derived): when a branch is merged, `archive` returns its name as `archive/<name>`.
- criterion (derived): `archive` leaves unmerged branches out.
