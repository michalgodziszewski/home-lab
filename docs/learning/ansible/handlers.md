# Handlers

A **handler** is a task that runs only when another task changed something, once, at the end of the play:

```yaml
- name: Ensure SSH accepts keys only and root as configured
  ansible.builtin.copy:
    dest: /etc/ssh/sshd_config.d/10-home-lab.conf
    ...
  notify: Reload sshd
```

`notify` names the handler exactly. When the file is unchanged, sshd is not reloaded, so the second run touches
nothing.

## In practice

- `meta: flush_handlers` runs the notified handlers at that point instead of at the end of the play. It runs all
  of them, those of earlier roles too.
- A handler is notified only by a task that changed something. In `--check` a `command` task does not run, so its
  handler is never notified and never tested: a handler's mistake shows only in the real run.
- When a run fails, the pending notifications are lost. A second run finds the state already changed, notifies
  nothing, and the restart or reload has to be done by hand.
