# Check mode, diff and idempotency

## `--check` and `--diff`

- `--check` runs every module in simulation: it reports what it **would** change and changes nothing.
- `--diff` prints what changes in each file, as `git diff` does: `-` removed, `+` added. For a file whose content
  is already right it shows the other difference, such as `"mode": "0644"` → `"0440"`.

Every run that changes a host is first shown with `--check --diff`.

Check mode has a trap: a task that depends on an earlier one can fail, because the earlier one only pretended.
On `pve` the user `michal` was not created in check mode, so `authorized_key` could not find his home directory.
Giving it the full `path:` fixed that.

A `command` task does not run in check mode at all: see [Read, compare, change](read-compare-change.md).

## Idempotency

A run is **idempotent** when a second run on an unchanged host reports `changed=0`. Each module found the state
already right and did nothing. After every first run the playbook is run again to prove it:

```
PLAY RECAP
pve   : ok=6  changed=0  unreachable=0  failed=0
```

## `validate`

`validate:` checks a file before it replaces the old one: Ansible writes a temporary file, runs the command on it
(`%s` is its path), and moves it into place only when the command succeeds.

- `visudo -cf %s` for sudoers: a broken file would stop `sudo` for everyone.
- `sshd -t -f %s` for SSH settings: a broken file could stop new logins.

## `ignore_errors` in check mode

`ignore_errors: "{{ ansible_check_mode }}"` lets a task fail only in a dry run. It is used on enabling a timer whose
file the dry run only pretended to write; in the real run any error stops the play.
