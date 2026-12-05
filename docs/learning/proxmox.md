# Proxmox

Only what the lab has used so far; each part is added in the task where it first appears.

## Guests: VMs and containers (HL-1 T03)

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

A VM's label and its hostname are independent: before T03 the VM was `ubuntu-desktop` in Proxmox and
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

## Backups and the off-site copy

- Every Sunday at 03:00 the Proxmox backup job (vzdump) writes both guests to the SATA disk:
  `/mnt/pve/local-sata/dump/vzdump-lxc-200-<date>.tar.zst` and `vzdump-qemu-101-<date>.vma.zst`, each with a
  `.log` and a `.notes` file. The job names guests by VMID, so a rename does not touch it.
- At 04:00 a systemd **timer** starts a **service**: the timer says when, the service says what. The service runs
  `/usr/local/sbin/sync-pihole-backup-gdrive.sh`, which hard-links the 2 newest pihole archives into a staging
  folder on the same disk and makes the Drive folder match it with `rclone sync`.
- How to check and restore: `docs/runbooks/backup-restore.md`.
- `gbackup:` is an rclone **crypt** remote over Google Drive: names and content are encrypted on the Drive and
  shown decrypted by rclone.
- `rclone moveto gbackup:dns01 gbackup:pihole` renamed the folder on Google's side, without uploading again;
  `--dry-run` shows what would move. `DRY_RUN=1` does the same for the sync script.

```
systemctl list-timers --all | grep sync    # the timers, their next and last run
sudo DRY_RUN=1 /usr/local/sbin/sync-pihole-backup-gdrive.sh
```

## The backup job (HL-1 T04)

A backup job is an entry in `/etc/pve/jobs.cfg` — Datacenter → Backup in the web UI: which guests, when, to which
storage. `/etc/pve/` is Proxmox's own file system, shared by the nodes of a cluster; it is changed through the API,
never edited by hand.

| Field | In the lab | Means |
|---|---|---|
| `vmid` | `101,200` | the guests |
| `schedule` | `Sun 03:00` | when, in systemd's calendar format |
| `storage` | `local-sata` | where the archives go |
| `mode` | `snapshot` | the guest keeps running during the backup |
| `prune-backups` | `keep-last=2` | **retention**: after a successful backup, delete all but the 2 newest of each guest |

Retention runs after the next backup, not when the setting changes.

**`pvesh`** calls the same REST API the web UI uses, at the same paths:

```
sudo pvesh get /cluster/backup                          # every backup job
sudo pvesh get /cluster/backup/<id> --output-format json
sudo pvesh set /cluster/backup/<id> --vmid 101,200 --prune-backups keep-last=2
```

**The QEMU guest agent** runs inside a VM and lets Proxmox talk to its system. In a snapshot backup Proxmox asks it to
freeze the file systems for a moment (fs-freeze), so the copy is consistent, as after a clean shutdown. It needs
`agent: enabled=1` in the VM's configuration and the `qemu-guest-agent` service inside;
`sudo qm agent 101 ping` answers when both are there.

## Testing a restore

A backup nobody restored is a hope. `pct restore` builds a new container from an archive, configuration included —
so the copy carries the original's address. Before it starts it gets another identity:

```
sudo pct restore 900 <archive> --storage local-lvm
sudo pct set 900 --hostname pihole-test --onboot 0 --net0 name=eth0,...,ip=192.168.0.31/24,type=veth
sudo pct start 900
sudo pct stop 900 && sudo pct destroy 900 --purge
```

- Two machines with one IP or one MAC in a network get the traffic at random. `--net0` without `hwaddr` gets a new
  MAC.
- `--onboot 0`, or the copy starts by itself when the host reboots.
- `pct stop` is pulling the plug; `pct shutdown` asks the system to shut down. `pct destroy` removes the container
  and its disk; `--purge` also removes the VMID from backup jobs, replication and HA.
- `lvs` lists the guests' disks on `local-lvm`; `vm-900-disk-0` gone means the space is back.

## `/tmp` is in memory

On Proxmox 9 (Debian 13) `/tmp` is a `tmpfs`: files there take RAM. The old sync script copied the archives there and
never removed them — 5.7 GiB of RAM until a reboot. Large temporary files belong on a disk, removed when the script
ends.

## The Perl locale warning

`pct` and `qm` are written in Perl. The workstation sends its `LC_*=pl_PL.UTF-8` over SSH (`SendEnv` on the client,
`AcceptEnv` on the host), the host has only `en_US.UTF-8`, and Perl warns `Setting locale failed` before it falls
back to English. It is harmless; generating `pl_PL.UTF-8` on the host is in `ideas.md`.
