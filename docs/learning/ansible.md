# Ansible

Only what the lab has used so far; each part is added in the task where it first appears.

## What Ansible is (HL-1 T01)

Ansible manages machines from one place — here the workstation VM. It connects over SSH, sends a small Python
program to the machine, runs it and reads the result. The managed machines need only SSH and Python; nothing is
installed on them.

You describe the **state** you want ("the package is installed", "the user exists"), not the steps to get there.
That is why the same thing can run many times: when the state is already right, Ansible changes nothing.

## Where it is installed

In the repository's own Python environment, `.venv/`, with the versions fixed in `requirements.txt`:

```
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/ansible --version
```

`--version` also prints `config file`: the `ansible.cfg` of the repository, read when you run Ansible from the
repository's directory.

## `ansible.cfg`

| Setting | Meaning |
|---|---|
| `inventory` | where the list of machines is, so no command needs `-i` |
| `private_key_file` | log in with the lab's key `~/.ssh/home-lab_ed25519` |
| `interpreter_python = auto_silent` | find Python on each machine without a warning |
| `result_format = yaml` | print results as readable YAML |
| `pipelining` | fewer SSH connections per task, so faster |

## Inventory

`ansible/inventory/hosts.yml` lists the machines:

- a **host** is one machine with a name (`pve`, `pihole`, `workstation`) and how to reach it (`ansible_host` is
  its address);
- a **group** is a set of hosts (`proxmox`, `lxc`, `vms`); the group `all` always holds every host.

Variables can belong to a group (`ansible/inventory/group_vars/all.yml` sets `ansible_user: michal` for every host)
or to one host. A host's own variable wins over its group's. In T01 `pve` had its own `ansible_user: root`, because
`michal` did not exist there yet; T02 removed it, so `pve` now takes `michal` from `all`. `group_vars/` must sit
next to the inventory file, or Ansible does not read it.

`workstation` has `ansible_connection: local`: Ansible runs on it directly, without SSH to itself.

```
.venv/bin/ansible-inventory --graph          # the groups and their hosts
.venv/bin/ansible-inventory --graph --vars   # the same with each host's variables
```

## Ad-hoc commands

An ad-hoc command runs one module once, without a playbook:

```
ansible <target> -m <module> -a "<arguments>"
```

| Part | Meaning | Used so far |
|---|---|---|
| target | which hosts: a host, a group, or several joined by `,` | `all`, `pihole` |
| `-m` | the module to run | `ping`, `command` |
| `-a` | the module's arguments | `-a "uptime"` |

A **module** is a ready-made piece of Ansible that does one thing.

- `ping` checks the whole chain — SSH, the key, Python on the machine. It is not a network ping. `pong` means
  Ansible can manage the machine.
- `command` runs a program on the machine, without a shell.

```
.venv/bin/ansible all -m ping
.venv/bin/ansible pihole -m command -a "uptime"
```

## Reading a result

```
pihole | SUCCESS => {
    "changed": false,
    "ping": "pong"
}
```

- `SUCCESS`, `FAILED` or `UNREACHABLE` — whether it worked, and if not, whether the machine was reached at all.
- **`changed`** — whether the task changed anything on the machine. `ping` never does. `command` always reports
  `true`, because Ansible cannot know what an arbitrary command did; modules that understand their job report
  `true` only when they really changed something.
- Hosts answer in any order, because Ansible works on them in parallel.

## Playbooks (HL-1 T02)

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

## Roles

A **role** is a reusable package of tasks that does one thing, kept in `ansible/roles/<name>/`. The playbook only
names it. `roles_path = ansible/roles` in `ansible.cfg` tells Ansible where roles live.

```
ansible/roles/base/
├── defaults/main.yml   the role's variables and their default values
├── tasks/main.yml      the tasks, run top to bottom
└── handlers/main.yml   tasks that run only when notified
```

## Variables and defaults

`{{ base_user }}` in a task is replaced with the variable's value (Jinja2 templating). Variables start with the
role's name, so two roles cannot clash.

`defaults/main.yml` has the lowest priority: anything in the inventory overrides it. The role sets
`base_permit_root_login: "no"`; `ansible/inventory/group_vars/proxmox.yml` sets `prohibit-password`, and because
`pve` is in the group `proxmox`, only `pve` gets it.

`lookup('ansible.builtin.file', '~/.ssh/home-lab_ed25519.pub')` reads a file on the machine that runs Ansible,
not on the managed host. `"no"` is quoted because YAML would read a bare `no` as false.

## `become`

Ansible logs in as `michal` and becomes root with `sudo` only where it is needed: `become: true` on the play, or
`-b` on an ad-hoc command.

```
.venv/bin/ansible pve -m command -a whoami       # michal
.venv/bin/ansible pve -b -m command -a whoami    # root
```

| Option | Asks for | When |
|---|---|---|
| `-K` (`--ask-become-pass`) | the `sudo` password | `sudo` still needs one; used once on `pihole` to bootstrap |
| `-k` (`--ask-pass`) | the SSH password | never in the lab: every login uses a key |

The password typed for `-K` stays in memory for that run only.

## `--check` and `--diff`

- `--check` runs every module in simulation: it reports what it **would** change and changes nothing.
- `--diff` prints what changes in each file, as `git diff` does: `-` removed, `+` added. For a file whose content
  is already right it shows the other difference, such as `"mode": "0644"` → `"0440"`.

Every run that changes a host is first shown with `--check --diff`.

Check mode has a trap: a task that depends on an earlier one can fail, because the earlier one only pretended.
On `pve` the user `michal` was not created in check mode, so `authorized_key` could not find his home directory.
Giving it the full `path:` fixed that.

## Idempotency

A run is **idempotent** when a second run on an unchanged host reports `changed=0`. Each module found the state
already right and did nothing. After every first run the playbook is run again to prove it:

```
PLAY RECAP
pve   : ok=6  changed=0  unreachable=0  failed=0
```

## Handlers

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

## `validate`

`validate:` checks a file before it replaces the old one: Ansible writes a temporary file, runs the command on it
(`%s` is its path), and moves it into place only when the command succeeds.

- `visudo -cf %s` for sudoers: a broken file would stop `sudo` for everyone.
- `sshd -t -f %s` for SSH settings: a broken file could stop new logins.
