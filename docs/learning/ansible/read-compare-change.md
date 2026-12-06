# Read, compare, change

Without a module for the job, a pair of `command` tasks keeps the state: one reads, one changes only on a
difference. The weekly backup job in `roles/proxmox_backup`:

```yaml
- name: Read the weekly backup job
  ansible.builtin.command: pvesh get /cluster/backup/{{ proxmox_backup_job_id }} --output-format json
  register: proxmox_backup_job
  changed_when: false
  check_mode: false

- name: Ensure the weekly backup job covers the guests and keeps the set number of copies
  ansible.builtin.command: >-
    pvesh set /cluster/backup/{{ proxmox_backup_job_id }}
    --vmid {{ proxmox_backup_job_vmids | join(',') }}
    ...
  vars:
    proxmox_backup_job_now: "{{ proxmox_backup_job.stdout | from_json }}"
  when: >-
    proxmox_backup_job_now.vmid != proxmox_backup_job_vmids | join(',')
    or ...
  changed_when: true
```

- `>-` folds the lines into one, joined by spaces: a long command stays readable.
- `from_json` turns the JSON text into a dictionary; `vars:` on a task defines a helper only that task sees.
- `join(',')` turns `[101, 200]` into `101,200`.
- A key with a dash is read with brackets: `['prune-backups']['keep-last']`; with a dot Jinja2 would read a minus.
- `| string` on both sides: Proxmox returns `"7"` as text, the variable is the number `2`, and text never equals a
  number.
- Test such a condition locally on the real JSON before the run: a small playbook on `localhost` that prints each
  part of the `when`.

## `command` in a dry run

Under `--check` a `command` task does not run and reports `skipping`: Ansible cannot know what a command would do.
The dry run never shows the `pvesh set`; the local test of the condition is the proof. A `template` task, by
contrast, shows its whole diff under `--check --diff`.
