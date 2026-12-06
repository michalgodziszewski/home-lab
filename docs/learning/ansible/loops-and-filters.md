# Loops, `register` and filters

## Loops and `register`

```yaml
- name: Read the configuration of each container
  ansible.builtin.command: pct config {{ item.key }}
  loop: "{{ proxmox_guests_lxc | dict2items }}"
  register: proxmox_guests_lxc_config
  changed_when: false
  check_mode: false
```

- `loop` repeats the task for each element, available as `item`; `dict2items` turns `{200: pihole}` into
  `[{key: 200, value: pihole}]`.
- `register` stores the result; with a loop the results are a list in `.results`, and each result keeps its
  element under `item`.
- A loop over the results of a loop nests: in a loop over the renames' results, the VMID is `item.item.item.key` —
  the rename's result, the read's result, the original element. A chain of filters (below) turns that into a plain
  list.
- `changed_when: false` says the command only reads; `check_mode: false` runs it for real even under `--check`, so
  the dry run knows the current state.

## A chain of filters

Filters run left to right, like a pipe in bash. The handler that restarts renamed containers gets a plain list of
VMIDs instead of nested results:

```yaml
loop: "{{ proxmox_guests_lxc_renamed.results | selectattr('changed') | map(attribute='item.item.key') | list }}"
```

| Filter | Does | Here |
|---|---|---|
| `selectattr('changed')` | keeps the elements whose attribute is true | only the containers really renamed |
| `map(attribute='item.item.key')` | takes one value from each element; dots go deeper | `[200]` |
| `list` | turns `map`'s lazy result into a list | what `loop` expects |

The task then uses `{{ item }}` alone: `pct reboot {{ item }}`.
