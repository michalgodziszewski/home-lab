# `workstation`

The machine the work is done on: a desktop reached remotely, with the code of every project, Ansible that manages the
lab, the agent, and the documentation sites. Commands run on it unless a section says otherwise.

| | |
|---|---|
| Address | 192.168.0.150 |
| Name in Proxmox | VM `101 workstation` on [`pve`](pve.md) |
| System | Ubuntu 24.04 with the GNOME desktop |
| Login | Remote Desktop, or `michal` over SSH with a key and `sudo`; no login for `root` |

## Hardware

A virtual machine: 4 processor cores of the host's type, 12 GB of memory, UEFI. The QEMU guest agent runs in it, so the
host can shut it down cleanly and freeze its files for a backup.

## Storage

One disk of 80 GB on `local-lvm`, mounted as `/`. The swap is a 4 GB file, `/swap.img`.

| Path | Holds |
|---|---|
| `~/Desktop/ai-system` | the skills, the plans of every project and the notes |
| `~/Desktop/projects` | the repositories of the projects, this one included |

## Network

The address comes from the router by DHCP and is fixed there. The machine asks `pihole` for names and has `1.1.1.1` as
the second server, so the Internet works when `pihole` is down.

## Guests

The machine runs guests of its own, for development only:

- Docker containers: the development database of the Learning Platform, reachable from this machine only;
- `linux-lab`, a Multipass VM for practising Linux, started when needed.

## Services

| Service | Port | What it does |
|---|---|---|
| `gnome-remote-desktop` | 3389 | Remote Desktop: logs in and opens a new session |
| `gnome-remote-desktop` of the user | 3390 | Remote Desktop: shares the session that is already open |
| `docs-sites` | 5173 | documentation of the Learning Platform |
| | 5174 | this documentation |
| | 5175 | the learning site |
| the Learning Platform, when started | 4200 | the application in development; it listens on this machine only for now |
| `docker` | — | containers |
| `mysql` | 3306, this machine only | a local database server |

`docs-sites` is a service of the user, kept in the ai-system repository (`scripts/serve-docs.sh`). It starts with the
machine, without anyone logged in:

```
systemctl --user status docs-sites
systemctl --user restart docs-sites
```

Ansible runs from here against every machine, this one included (`ansible_connection: local`). That is why the update
playbook never reboots the host: it would cut off its own run.

## Backup

Every Sunday to the host. There is no copy outside the house: it is too big for the Google Drive. What cannot be lost is
elsewhere too: the code on GitHub, the secrets in Bitwarden. See [Backup and restore](../runbooks/backup-restore.md).

## Firewall

On, for the LAN only: SSH, Remote Desktop, the Learning Platform and the documentation sites. A program on any other
port is not visible outside this machine. The rules: [Firewall](../security/firewall.md).
