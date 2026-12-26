I replaced the hand-written sort with `names.sort((a, b) => a.localeCompare(b))`. This changes the behavior: names that differ only in case now come in another order.
