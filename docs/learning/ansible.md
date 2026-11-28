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
or to one host (`pve` has `ansible_user: root` until `michal` exists there). A host's own variable wins over its
group's. `group_vars/` must sit next to the inventory file, or Ansible does not read it.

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
