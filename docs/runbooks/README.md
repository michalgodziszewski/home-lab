# Runbooks

One procedure per page: what to do when something has to be checked, restored or changed by hand. Commands run on
the Proxmox host (`ssh pve`) unless a step says otherwise.

- [Backup and restore](backup-restore.md) — what is backed up, how to check it, how to bring a guest back
- [Update every machine](update.md) — the update playbook, undoing an update of a guest, rebooting the host safely
- [Disk space](disk-space.md) — how full the thin pool may get, how to check it, how to free space
- [SSH keys](ssh-keys.md) — who may log in, letting a new device in, shutting out a lost one
