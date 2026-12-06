# Ansible

How the lab's machines are managed from the workstation, in the order the concepts build on each other.

- [What Ansible is](basics.md) — the idea, where it is installed, `ansible.cfg`
- [Inventory and ad-hoc commands](inventory.md) — hosts, groups, one module run once, reading a result
- [Playbooks, tasks and roles](playbooks-and-roles.md) — plays, modules, roles and what goes where
- [Variables and conditions](variables.md) — defaults, which value wins, `when`
- [`become`](become.md) — root with `sudo`, only where needed
- [Check mode, diff and idempotency](check-diff-idempotency.md) — a dry run, a second run with no changes, `validate`
- [Handlers](handlers.md) — tasks that run only after a change
- [Loops, `register` and filters](loops-and-filters.md) — repeating a task, keeping its result, reshaping it
- [Templates](templates.md) — files built from variables
- [Read, compare, change](read-compare-change.md) — keeping a state without a module for it
