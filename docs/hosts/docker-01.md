# `docker-01`

The machine every container of the lab runs on. Each service is a Compose stack in its own folder; none runs yet,
Traefik and the VPN come first. Commands run in it (`ssh docker-01`).

| | |
|---|---|
| Address | 192.168.0.22 |
| Name in Proxmox | VM `102 docker-01` on [`pve`](pve.md) |
| System | Ubuntu 24.04 Server, cloned from the template `801 tpl-ubuntu-server-vm` |
| Login | `michal` with a key and `sudo`; no login for `root` |

## Hardware

A virtual machine: 4 processor cores of the host's type, 6 GB of memory, BIOS boot. The QEMU guest agent runs in it, so
the host can shut it down cleanly and freeze its files for a backup.

## Storage

One disk of 40 GB on `local-lvm`, mounted as `/`, with `discard` on: space freed inside the machine goes back to the
thin pool. It can grow later. The swap is a 2 GB file, `/swap.img`.

| Path | Holds |
|---|---|
| `/opt/stacks/<service>/` | one Compose stack per service: its `compose.yaml` and its files; owned by `michal` |
| `/var/lib/docker` | images, containers and volumes, kept by Docker |
| `/etc/docker/daemon.json` | the daemon's settings, written by Ansible |

## Network

The address is static, set by cloud-init in Proxmox (`ipconfig0`), with the router as the gateway and `pihole` as the
only DNS server. Docker adds a bridge `docker0` (172.17.0.0/16) and one network per Compose stack; they exist only inside
this machine.

## Services

Docker Engine with the Compose plugin, from Docker's own apt repository. The role `docker` sets it up
(`ansible/playbooks/docker.yml`), and `update.yml` keeps it up to date like every other package.

Docker is used through `sudo` only; nobody is in the group `docker`. A member of that group is root without leaving a
trace, while every `sudo` command is logged, so the raise stays visible:

```
sudo docker ps                                            # the running containers
cd /opt/stacks/<service> && sudo docker compose up -d     # start or update a stack
sudo docker compose logs -f                               # follow its logs
```

The daemon runs hardened (`daemon.json`):

| Setting | What it does |
|---|---|
| `no-new-privileges` | a process in a container cannot gain rights through a setuid program, such as `sudo` in its image |
| `icc: false` | containers on the default bridge cannot reach each other; a Compose stack talks inside its own network |
| `live-restore` | containers keep running while the daemon restarts or is upgraded |
| `json-file`, 10 MB × 3 | the logs of a container are rotated and never take more than 30 MB |

The daemon listens on its local socket only, never on a network port.

## Backup

Every Sunday to the host, with the other guests. There is no copy outside the house yet. A stack keeps what matters in
its folder or in a named volume, so a restored machine brings its services back. See
[Backup and restore](../runbooks/backup-restore.md).

## Firewall

On, for the LAN only: SSH. A port a container publishes is not visible outside this machine until it is on the list of
`102` in `ansible/inventory/host_vars/pve.yml`. Docker writes its own `iptables` rules inside the machine, which is why
the filtering is done on the host and not here. The rules: [Firewall](../security/firewall.md).
