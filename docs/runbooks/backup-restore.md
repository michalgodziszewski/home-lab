# Backup and restore

What is backed up, how to check it, and how to bring a guest back. Commands run on the Proxmox host (`ssh pve`)
unless a step says otherwise.

## What is backed up

| Guest | Local copy | Off-site copy |
|---|---|---|
| `200 pihole` (LXC) | `local-sata`, the 2 newest | `gbackup:pihole` on Google Drive, encrypted, the 2 newest |
| `101 workstation` (VM) | `local-sata`, the 2 newest | none: too big for the 15 GiB Drive; its code is on GitHub, its secrets in Bitwarden |

- Sunday 03:00: the Proxmox backup job `backup-07479dd1-162c` (vzdump, mode snapshot, zstd) writes both guests to
  `/mnt/pve/local-sata/dump/` and then deletes all but the 2 newest of each (`keep-last=2`).
- Sunday 04:00: `sync-pihole-backup-gdrive.timer` starts `/usr/local/sbin/sync-pihole-backup-gdrive.sh`, which makes
  `gbackup:pihole` hold exactly the 2 newest pihole backups. Deleted files skip the Drive trash
  (`--drive-use-trash=false`).
- Both come from the role `proxmox_backup` (`ansible/playbooks/proxmox.yml`); change them there, not in the web UI.

## Before you need it

The off-site copy is encrypted with the passwords of the rclone crypt remote, kept in `/root/.config/rclone/rclone.conf`
on the host. If the host is lost, that file is lost with it, so a copy of the `[gbackup]` section and of both
passwords in plain form is kept in Bitwarden. Take the section from the file itself, not from `rclone config show`,
which prints `*** ENCRYPTED ***` in place of the passwords:

```
sudo awk '/^\[/{s=($0=="[gbackup]")} s' /root/.config/rclone/rclone.conf
sudo rclone reveal "$(sudo awk -F' = ' '/^\[/{s=($0=="[gbackup]")} s && $1=="password"{print $2}' /root/.config/rclone/rclone.conf)"
```

The same with `password2` for the second password.

## Check that the backups ran

```
ls -lh /mnt/pve/local-sata/dump/                          # 2 archives per guest, with .log and .notes
sudo journalctl -u sync-pihole-backup-gdrive.service -n 40 # the last off-site sync
sudo rclone lsl gbackup:pihole                            # what is on the Drive
sudo rclone about gdrive:                                 # Drive usage; Trashed should be 0
```

In the web UI: Datacenter → Backup shows the job; a guest's Backup tab lists its copies.

## Restore a container in place

When `pihole` is broken and should go back to a backup. DNS is down until the container starts again; the
workstation falls back to `1.1.1.1`.

```
sudo pct stop 200
sudo pct restore 200 /mnt/pve/local-sata/dump/vzdump-lxc-200-<date>.tar.zst --storage local-lvm --force
sudo pct start 200
dig @192.168.0.21 google.com +short                       # on the workstation
```

`--force` overwrites the existing container 200, its disk included.

## Restore a container next to the original (test)

The copy carries the original's address 192.168.0.21; it gets another address and MAC before it starts, so the
network never sees two machines with one address. Pi-hole's DHCP server is off, so the copy hands out nothing.

```
sudo pct restore 900 /mnt/pve/local-sata/dump/vzdump-lxc-200-<date>.tar.zst --storage local-lvm
sudo pct set 900 --hostname pihole-test --onboot 0 \
  --net0 name=eth0,bridge=vmbr0,firewall=1,gw=192.168.0.1,ip=192.168.0.31/24,type=veth
sudo pct config 900                                       # hostname, onboot 0, new ip and hwaddr
sudo pct start 900
sudo pct exec 900 -- hostname
dig @192.168.0.31 google.com +short                       # on the workstation
sudo pct stop 900
sudo pct destroy 900 --purge
```

Leaving out `hwaddr` in `--net0` makes Proxmox generate a new MAC. `--purge` also removes the VMID from backup
jobs, replication and HA. Tested on 2026-12-05 with the backup of 2026-11-29.

## Restore from Google Drive

The local restore test above does not validate the Google Drive copy. To check off-site recovery, download and restore the off-site archive as a separate exercise.

When the host or its SATA disk is lost. On a reinstalled host, with rclone and the remote's configuration restored
from Bitwarden:

```
sudo rclone lsl gbackup:pihole
sudo rclone copy gbackup:pihole/vzdump-lxc-200-<date>.tar.zst /mnt/pve/local-sata/dump/ -P
sudo pct restore 200 /mnt/pve/local-sata/dump/vzdump-lxc-200-<date>.tar.zst --storage local-lvm
sudo pct start 200
```

## Restore the workstation VM

Only from `local-sata`. Shut the VM down from inside first, or stop it:

```
sudo qm shutdown 101
sudo qmrestore /mnt/pve/local-sata/dump/vzdump-qemu-101-<date>.vma.zst 101 --storage local-lvm --force
sudo qm start 101
```

To test a VM backup without touching the original, restore it to a free VMID (e.g. 901) and detach its network
before the start: `sudo qm set 901 --net0 virtio,bridge=vmbr0,link_down=1`.
