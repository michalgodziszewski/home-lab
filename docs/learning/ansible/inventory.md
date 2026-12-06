# Inventory and ad-hoc commands

## Inventory

`ansible/inventory/hosts.yml` lists the machines:

- a **host** is one machine with a name (`pve`, `pihole`, `workstation`) and how to reach it (`ansible_host` is
  its address);
- a **group** is a set of hosts (`proxmox`, `lxc`, `vms`); the group `all` always holds every host.

Variables can belong to a group (`ansible/inventory/group_vars/all.yml` sets `ansible_user: michal` for every host)
or to one host. A host's own variable wins over its group's: `pve` once had its own `ansible_user: root`, while `michal` did
not exist there yet; without it, `pve` takes `michal` from `all`. `group_vars/` must sit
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
