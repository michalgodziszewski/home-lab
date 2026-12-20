# `pve`

The Proxmox VE host: the one physical machine of the lab. Every other machine is a guest on it, so when it is down,
the LAN has no Pi-hole and the workstation is off. Commands run on it (`ssh pve`) unless a section says otherwise.

| | |
|---|---|
| Address | 192.168.0.20 |
| Web UI | [https://192.168.0.20:8006](https://192.168.0.20:8006), with a self-signed certificate |
| Name in Proxmox | node `proxmox`; the node is not renamed, its guests' configuration lives under that name |
| System | Proxmox VE 9 on Debian, time zone Europe/Warsaw |
| Login | `michal` with a key and `sudo`; `root` with a key only |

## Hardware

Lenovo ThinkCentre M720q, a 1-litre desktop computer.

| Part | What is in it |
|---|---|
| Processor | Intel Core i5-8400T, 6 cores, 6 threads |
| Memory | 32 GB DDR4-2666, 2 × 16 GB, both slots taken |
| NVMe disk | Intel SSDPEKKF256G7H, 256 GB: the system and the guests' disks |
| SATA disk | Goodram CX400, 256 GB: backups, templates, installation images |
| Network | one 1 Gb/s port, `nic0` |

## Storage

| Storage | Where | Size | Holds |
|---|---|---|---|
| `local` | `/var/lib/vz` on the system volume | 62 GB, shared with the system | nothing the lab needs |
| `local-lvm` | thin pool `data` on the NVMe disk | 138 GB | the disks of the running guests and their snapshots |
| `local-sata` | `/mnt/pve/local-sata`, the SATA disk | 234 GB | backups, the two templates, ISO images |

`local-lvm` is **thin**: a guest's disk takes only the space the guest has written, so the disks together may be larger
than the pool. When the pool is full, the guests get write errors, whatever their own disks say. Check it before adding
a guest or a disk:

```
sudo lvs pve/data                                         # Data%: how full the pool is
```

The disks of the VMs have `discard=on`, set by Ansible (`proxmox_guests_vm_discard` in
`ansible/inventory/host_vars/pve.yml`), so the weekly `fstrim` inside a VM gives the space of deleted files back to the
pool. How full the pool may get and how to free it: [Disk space](../runbooks/disk-space.md).

The volume group `pve` keeps 1 GB free (`sudo vgs`), room to grow the pool's metadata. The 16 GB of the NVMe disk
outside the partitions stay unused: taking them means changing the partition table of the running host, and the free
space helps the disk wear evenly.

## Network

- `vmbr0` is a bridge: a virtual switch that joins the port `nic0` with the network cards of the guests, so every guest
  is an ordinary machine of the LAN with its own address.
- The host has the fixed address 192.168.0.20/24 on `vmbr0`; the gateway is the router, 192.168.0.1.
- TSO is off on `nic0` (`post-up ethtool -K nic0 tso off` in `/etc/network/interfaces`).

## Guests

| VMID | Name | Kind | Cores | Memory | Disk | Starts with the host |
|---|---|---|---|---|---|---|
| 200 | `pihole` | LXC container | 1 | 1 GB | 8 GB on `local-lvm` | yes, first; 10 s before the next |
| 101 | `workstation` | VM | 4 | 12 GB | 80 GB on `local-lvm` | yes |
| 102 | [`docker-01`](docker-01.md) | VM | 4 | 6 GB | 40 GB on `local-lvm` | yes |
| 800 | `tpl-ubuntu-lxc` | container template | 1 | 512 MB | 8 GB on `local-sata` | never: a template |
| 801 | `tpl-ubuntu-server-vm` | VM template with cloud-init | 2 | 2 GB | 32 GB on `local-sata` | never: a template |

A new guest is cloned from a template, then gets its name, its backup and its ports in
`ansible/inventory/host_vars/pve.yml`.

```
sudo qm list                                              # the VMs
sudo pct list                                             # the containers
```

## Services

| Service | What it does |
|---|---|
| `pveproxy` | the web UI and the API on 8006 |
| `pve-firewall` | applies the firewall rules of the host and the guests |
| `pvescheduler` | runs the backup job |
| `sync-pihole-backup-gdrive.timer` | copies the backups of `pihole` to Google Drive |
| `chrony` | keeps the clock |

`rpcbind` is off. Ansible sets up the host with three playbooks: `bootstrap.yml` (access), `proxmox.yml` (the names of
the guests, backups, firewall) and `update.yml` (updates).

## Backup

The host backs up its guests every Sunday; what, where and how to restore it is in the runbook
[Backup and restore](../runbooks/backup-restore.md). The host itself has no backup yet: after a loss Proxmox is
installed again, the playbooks restore what they hold, and the guests come back from their backups. What is not in a
playbook, such as `/etc/network/interfaces`, is set by hand.

The backups lie in the same computer as the guests: they help when the NVMe disk fails, not when the whole machine is
lost. Only `pihole` has a copy outside the house.

## Firewall

On, for the LAN only: SSH and the web UI. The rules and how to change them are on the page
[Firewall](../security/firewall.md).
