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

- Every Sunday at 03:00 the Proxmox backup job (vzdump) writes the container to the SATA disk:
  `/mnt/pve/local-sata/dump/vzdump-lxc-200-<date>.tar.zst`, with a `.log` and a `.notes` file. The job names the
  guest by VMID, so a rename does not touch it.
- At 04:00 a systemd **timer** starts a **service**: the timer says when, the service says what. The service runs
  `/usr/local/sbin/sync-pihole-backup-gdrive.sh`, which copies the 7 newest archives to a staging folder and makes
  the Drive folder match it with `rclone sync`.
- `gbackup:` is an rclone **crypt** remote over Google Drive: names and content are encrypted on the Drive and
  shown decrypted by rclone.
- `rclone moveto gbackup:dns01 gbackup:pihole` renamed the folder on Google's side, without uploading again;
  `--dry-run` shows what would move. `DRY_RUN=1` does the same for the sync script.

```
systemctl list-timers --all | grep sync    # the timers, their next and last run
sudo DRY_RUN=1 /usr/local/sbin/sync-pihole-backup-gdrive.sh
```

## The Perl locale warning

`pct` and `qm` are written in Perl. The workstation sends its `LC_*=pl_PL.UTF-8` over SSH (`SendEnv` on the client,
`AcceptEnv` on the host), the host has only `en_US.UTF-8`, and Perl warns `Setting locale failed` before it falls
back to English. It is harmless; generating `pl_PL.UTF-8` on the host is in `ideas.md`.
