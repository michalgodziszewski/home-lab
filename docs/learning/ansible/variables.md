# Variables and conditions

## Variables and defaults

`{{ base_user }}` in a task is replaced with the variable's value (Jinja2 templating). Variables start with the
role's name, so two roles cannot clash.

`defaults/main.yml` has the lowest priority: anything in the inventory overrides it. The role sets
`base_permit_root_login: "no"`; `ansible/inventory/group_vars/proxmox.yml` sets `prohibit-password`, and because
`pve` is in the group `proxmox`, only `pve` gets it.

`lookup('ansible.builtin.file', '~/.ssh/home-lab_ed25519.pub')` reads a file on the machine that runs Ansible,
not on the managed host. `"no"` is quoted because YAML would read a bare `no` as false.

## Where variables live, and which one wins

| Place | Holds | Example |
|---|---|---|
| `roles/<role>/defaults/main.yml` | the role's settings, lowest priority | `base_manage_hostname: true` |
| `inventory/group_vars/<group>.yml` | everything for the hosts of a group | `proxmox.yml`, `lxc.yml`: `base_manage_hostname: false` |
| `inventory/host_vars/<host>.yml` | one host's own values | `pve.yml`: the guests and their names |

The more specific place wins: defaults < `group_vars/all` < `group_vars/<group>` < `host_vars/<host>`. So `base`
sets the hostname on `workstation` (nothing overrides `true`) and skips `pve` and `pihole`.

An ad-hoc command does not load roles, so it does not see their defaults: `ansible workstation -m debug -a
var=base_manage_hostname` prints `undefined`, though the variable is `true` inside a play.

## `when`

`when:` runs a task only when the condition is true; otherwise the task is `skipping`:

```yaml
- name: Ensure the hostname is the inventory name
  ansible.builtin.hostname:
    name: "{{ inventory_hostname }}"
  when: base_manage_hostname
```

`inventory_hostname` is the host's name in `hosts.yml`. A condition that contains `: ` is quoted whole, or YAML
reads it as a new key: `when: "'hostname: ' ~ item.item.value not in item.stdout_lines"`. `~` joins text in
Jinja2.
