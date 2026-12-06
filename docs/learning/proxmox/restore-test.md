# Testing a restore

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

The full procedure: [Backup and restore](../../runbooks/backup-restore.md).
