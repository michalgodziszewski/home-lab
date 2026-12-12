# `pihole`

The DNS server of the home network: it turns names into addresses, answers for the lab's own names and refuses the
names of advertising and tracking servers. Commands run in it (`ssh pihole`).

| | |
|---|---|
| Address | 192.168.0.21 |
| Web UI | [http://192.168.0.21/admin](http://192.168.0.21/admin) |
| Name in Proxmox | container `200 pihole` on [`pve`](pve.md) |
| System | Ubuntu 24.04 |
| Login | `michal` with a key and `sudo`; no login for `root` |

## Hardware

An unprivileged LXC container: it shares the kernel of the host and has no hardware of its own. It may use 1 processor
core, 1 GB of memory and 512 MB of swap.

## Storage

One disk of 8 GB on `local-lvm`, mounted as `/`.

| Path | Holds |
|---|---|
| `/etc/pihole/` | the settings (`pihole.toml`), the blocklists (`gravity.db`) and the history of queries, kept for 91 days |
| `/etc/unbound/unbound.conf.d/` | the configuration of Unbound |

## Network

The address is fixed in the container's configuration on the host, not in the container. The container itself asks
`1.1.1.1`, not its own Pi-hole, so it can still update when Pi-hole is broken.

## Guests

None.

## Services

| Service | Listens on | What it does |
|---|---|---|
| `pihole-FTL` | 53, 80, 443 | Pi-hole: answers the LAN, blocks, remembers answers; the web UI |
| `unbound` | 127.0.0.1:5335 | finds the answers Pi-hole does not know, and checks their signatures (DNSSEC) |

Pi-hole asks only Unbound, and Unbound asks the servers responsible for each name, starting from the root servers. No
company such as Google or Cloudflare sees the list of names the home asks for. How a question travels is on the page
[Network](../lab/network.md).

- **Own names** (`dns.hosts` in the settings): `router`, `proxmox` and `pihole` under `michtron.com`.
- **Blocklists**: StevenBlack and HaGeZi Multi, refreshed every Sunday at 04:13.

```
pihole status                                             # is blocking on
sudo pihole -q example.com                                # is this name on a blocklist
sudo pihole disable 5m                                    # stop blocking for five minutes
dig @192.168.0.21 google.com +short                       # from another machine: does DNS answer
```

## Backup

Every Sunday to the host and, as the only guest, encrypted to Google Drive. Restoring it, also next to the original for
a test: [Backup and restore](../runbooks/backup-restore.md).

## Firewall

On, for the LAN only: SSH, DNS and the web UI. The rules: [Firewall](../security/firewall.md).
