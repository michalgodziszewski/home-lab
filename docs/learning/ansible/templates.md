# Templates

`template` is `copy` that first fills in `{{ variables }}` (Jinja2); the source ends in `.j2`. The sync script in
`roles/proxmox_backup/templates/` has variables only in its header; the bash below is wrapped in
`{% raw %} … {% endraw %}`, because bash's `${#BACKUPS[@]}` contains `{#`, which Jinja2 reads as the start of a
comment (`Missing end of comment tag`).

| Module | Wanted state | A detail that matters |
|---|---|---|
| `hostname` | the machine's hostname | sets it at once and in `/etc/hostname` |
| `lineinfile` | one line in a file | `regexp:` finds the line to replace; without a match `line:` is added at the end |
| `template` | a file built from a template | reports `ok` when the result already matches |
| `systemd_service` | a unit enabled and started | `daemon_reload: true` makes systemd read new unit files |
