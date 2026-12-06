# Backups

## Backups and the off-site copy

- Every Sunday at 03:00 the Proxmox backup job (vzdump) writes both guests to the SATA disk:
  `/mnt/pve/local-sata/dump/vzdump-lxc-200-<date>.tar.zst` and `vzdump-qemu-101-<date>.vma.zst`, each with a
  `.log` and a `.notes` file. The job names guests by VMID, so a rename does not touch it.
- At 04:00 a systemd **timer** starts a **service**: the timer says when, the service says what. The service runs
  `/usr/local/sbin/sync-pihole-backup-gdrive.sh`, which hard-links the 2 newest pihole archives into a staging
  folder on the same disk and makes the Drive folder match it with `rclone sync`.
- How to check and restore: [Backup and restore](../../runbooks/backup-restore.md).
- `gbackup:` is an rclone **crypt** remote over Google Drive: names and content are encrypted on the Drive and
  shown decrypted by rclone.
- `rclone moveto gbackup:dns01 gbackup:pihole` renamed the folder on Google's side, without uploading again;
  `--dry-run` shows what would move. `DRY_RUN=1` does the same for the sync script.

```
systemctl list-timers --all | grep sync    # the timers, their next and last run
sudo DRY_RUN=1 /usr/local/sbin/sync-pihole-backup-gdrive.sh
```

## The backup job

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

## The QEMU guest agent

The agent runs inside a VM and lets Proxmox talk to its system. In a snapshot backup Proxmox asks it to freeze the
file systems for a moment (fs-freeze), so the copy is consistent, as after a clean shutdown. It needs
`agent: enabled=1` in the VM's configuration and the `qemu-guest-agent` service inside;
`sudo qm agent 101 ping` answers when both are there.
