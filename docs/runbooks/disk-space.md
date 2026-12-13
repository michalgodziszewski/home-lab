# Disk space

How full the thin pool `local-lvm` may get, how to check it, and how to free space. The pool holds the disks of every
running guest and their snapshots (see [`pve`](../hosts/pve.md#storage)); when it is full, every guest gets write
errors at once. Commands run on the Proxmox host (`ssh pve`) unless a step says otherwise.

## Check

```
sudo lvs pve/data                                         # the pool: Data% and Meta%
sudo lvs pve                                              # every guest disk and snapshot, with its own Data%
sudo vgs pve                                              # VFree: what the volume group has left
```

`Data%` is the space of the pool taken by written blocks, `Meta%` the space of its metadata, the map of those blocks.
Either one at 100% stops the guests writing. Read both against the same thresholds:

| Use | What it means |
|---|---|
| up to 50% | normal |
| 70% | free space before adding a guest or a disk |
| 85% | urgent: free space now |

Check it before adding a guest or a disk, and after an update.

## Free space

In order, cheapest first. Check `sudo lvs pve/data` after each step.

1. **Delete the snapshot `pre-update`** once the update it was taken for has proved good. A snapshot holds every block
   the guest has changed since, and while it exists nothing else below frees space on the host:

   ```
   sudo qm listsnapshot 101
   sudo qm delsnapshot 101 pre-update
   sudo pct listsnapshot 200
   sudo pct delsnapshot 200 pre-update
   ```

2. **Trim the guests.** A VM gives the blocks of deleted files back through `discard`; Ubuntu runs `fstrim` weekly
   (`fstrim.timer`). To do it now, inside the VM:

   ```
   sudo fstrim -v /
   ```

   A container has no virtual disk to pass discard; the host trims it:

   ```
   sudo pct fstrim 200
   ```

3. **Remove detached disks.** A disk left as `unusedN` in `qm config` still holds everything ever written to it. Look
   at its `Data%` in `sudo lvs pve` first; removing it cannot be undone:

   ```
   sudo qm config 101 | grep unused
   sudo qm disk unlink 101 --idlist unused0 --force 1
   ```

4. **Delete files inside the guests**, then trim as in step 2. Start from the largest folders:

   ```
   sudo du -xh --max-depth=2 / | sort -h | tail -20       # inside the guest
   ```

## A new VM disk

A disk passes discard only with `discard=on`. List it in `proxmox_guests_vm_discard` in
`ansible/inventory/host_vars/pve.yml` (the VMID and the disk, such as `scsi1`) and run `proxmox.yml` from the
workstation. The option waits as pending until the VM is shut down and started from Proxmox; a reboot from inside the
VM is not enough:

```
sudo qm pending 101                                       # nothing listed after the start
lsblk --discard                                           # inside the VM: DISC-GRAN and DISC-MAX not 0
```

## Grow the pool

The pool can grow into the free space of the volume group, while the guests run, but it can never shrink. The volume
group keeps 1 GB free for the metadata: when `Meta%` reaches 70%, give the metadata more room:

```
sudo lvextend --poolmetadatasize +256M pve/data
```

When `Data%` stays high after freeing space, the pool needs a bigger disk: there is no more free space to give it.
