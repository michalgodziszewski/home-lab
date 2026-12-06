# Guests: VMs and containers

Proxmox runs two kinds of guests:

| Kind | What it is | Tool | In the lab |
|---|---|---|---|
| VM | a whole virtual computer with its own kernel | `qm` | `101 workstation` |
| LXC container | a set of processes sharing the host's kernel, managed by Proxmox | `pct` | `200 pihole` |

Each guest has a number, the **VMID**; commands take the number, not the name.

## A guest's name

| | VM | LXC container |
|---|---|---|
| name in Proxmox | a label in the web UI and `qm list` (`qm set 101 --name workstation`) | the container's hostname (`pct set 200 --hostname pihole`) |
| hostname inside | set by the system inside; Proxmox never looks there | written by Proxmox into `/etc/hostname` and its block in `/etc/hosts` at every start |
| to rename fully | change both | change it in Proxmox and restart the container |

A VM's label and its hostname are independent: before the rename the VM was `ubuntu-desktop` in Proxmox and
`michal-Virtual-Machine` inside. A container has one name, kept by Proxmox:

```
# --- BEGIN PVE ---
192.168.0.21 pihole.michtron.com pihole
# --- END PVE ---
```

The host itself is the node `proxmox`, and its name must not change: the guests' configuration
(`/etc/pve/nodes/proxmox/`) and the backup job (`node proxmox`) depend on it.

## Commands used

```
sudo pct list                  # containers: VMID, status, name
sudo qm list                   # VMs: VMID, name, status, memory
sudo pct config 200            # a container's configuration, one "key: value" per line
sudo qm config 101             # the same for a VM
sudo pct set 200 --hostname pihole
sudo qm set 101 --name workstation
sudo pct reboot 200            # restart a container
sudo pct exec 200 -- hostname  # run a command inside a container
```
