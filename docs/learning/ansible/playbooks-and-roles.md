# Playbooks, tasks and roles

## Playbooks

A **playbook** is a file that says which hosts get which work. It is a list of **plays**; each play names its hosts
and what runs on them. `ansible/playbooks/bootstrap.yml` has one play:

```yaml
- name: Bootstrap access on every host
  hosts: all
  become: true
  roles:
    - base
```

```
.venv/bin/ansible-playbook ansible/playbooks/bootstrap.yml --limit pve --check --diff
```

`--limit pve` narrows `hosts: all` to one host for this run.

## Tasks and modules

A **task** is one wanted state, reached by one module:

```yaml
- name: Ensure sudo is installed
  ansible.builtin.apt:
    name: sudo
    state: present
```

- `name` says the state, not the action; it is what the run prints.
- The module checks the machine first and changes it only when the state differs: `apt` installs `sudo` only
  where it is missing.
- Modules are written with their full name: `ansible.builtin.*` ship with `ansible-core`; others come in
  **collections** (packs of modules). `authorized_key` is in `ansible.posix`, pinned in `requirements.yml` and
  installed with `ansible-galaxy collection install -r requirements.yml`.

The modules used so far:

| Module | Wanted state | A detail that matters |
|---|---|---|
| `apt` | a package is installed | `state: present` installs, never upgrades |
| `user` | a user exists, with a shell and groups | `append: true` adds the group and keeps the others |
| `authorized_key` | a public key is in `authorized_keys` | adds the key and keeps the other keys |
| `copy` | a file has this content, owner and mode | `content:` writes text without a source file |
| `systemd_service` | a service is running, reloaded, enabled | used by the handler |

More modules, used with templates: [Templates](templates.md).

## Roles

A **role** is a reusable package of tasks that does one thing, kept in `ansible/roles/<name>/`. The playbook only
names it. `roles_path = ansible/roles` in `ansible.cfg` tells Ansible where roles live.

```
ansible/roles/base/
├── defaults/main.yml   the role's variables and their default values
├── tasks/main.yml      the tasks, run top to bottom
└── handlers/main.yml   tasks that run only when notified
```

## Roles say how, playbooks say what goes where

Every lasting state lives in a role that does one thing; a playbook only gives roles to hosts.
`ansible/playbooks/proxmox.yml` gives the group `proxmox` two roles, run in this order:

```yaml
- name: Configure the Proxmox host
  hosts: proxmox
  become: true
  roles:
    - proxmox_guests
    - proxmox_backup
```

A step that runs once and leaves no state behind (moving a folder on the Drive, removing the files of an old name)
is not written into a playbook: it is run by hand and recorded in the change's Journal.
