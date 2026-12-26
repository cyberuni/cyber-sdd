<!-- ail 1.0 -->

# Snooze

(approved) A user silences a notification for an hour and gets it back afterward.
  <!-- ail -->

## What

People get notifications at moments they cannot act on them, and a dismissed notification is gone for good. Snooze
silences one for an hour and brings it back.

## Goals

- **G1** (approved) A user snoozes a notification, and it returns an hour later.
  <!-- ail -->

## Actors

- **A1** (assumed) the user, who receives notifications.
  <!-- ail -->

## Use cases

### **UC1** — Put a notification off (A1)
<!-- ail -->

(assumed)

- Trigger (assumed) the user snoozes a notification.
  <!-- ail -->
- Entry points (assumed) the notification (primary).
  <!-- ail -->
- Inputs (assumed) the notification.
  <!-- ail -->
- Success (assumed) G1 holds.
  <!-- ail -->
- Extensions: none, a snooze has no other outcome yet.

## Criteria

### UC1

- **R1** (assumed) a snoozed notification is shown again one hour after the user snoozed it.
  <!-- ail sdd.from: G1, UC1 -->

## Open questions

- Q1: Can a snoozed notification be cancelled before the hour ends, and does snoozing it twice extend the hour?
