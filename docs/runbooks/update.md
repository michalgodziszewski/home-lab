# Update every machine

How to bring the Proxmox host and its guests to the newest packages, how to undo an update that broke a guest, and
how to reboot the host safely. Ansible commands run on the workstation from the repository root with `.venv` active;
the rest on the Proxmox host (`ssh pve`) unless a step says otherwise.

## Run the update

```
ansible-playbook ansible/playbooks/update.yml --check --diff   # what would change; snapshots show as skipped
ansible-playbook ansible/playbooks/update.yml --diff           # the update
ansible-playbook ansible/playbooks/update.yml --diff           # again: every host must report changed=0
```

The playbook `ansible/playbooks/update.yml`, in order:

1. reads on every host which packages wait for an upgrade;
2. on the host, for each guest with upgrades waiting, replaces the snapshot `pre-update` with a fresh one (role
   `proxmox_snapshots`);
3. pins the Proxmox repositories: `pve-no-subscription` enabled, `pve-enterprise` and `ceph` disabled (role
   `proxmox_repositories`);
4. upgrades the host, then the containers, then the VMs (`apt dist-upgrade`, then `autoremove`; role `updates`);
5. reports per host whether a reboot is needed and why: a new kernel, or the packages listed in
   `/var/run/reboot-required.pkgs`.

It never reboots anything. The playbook runs on the workstation, which is a VM on the host: rebooting the host from
it would cut the run off.

Check afterwards on each machine:

```
apt list --upgradable                                     # only "Listing... Done"
```

## The snapshot `pre-update`

Each guest that was upgraded gets one snapshot `pre-update`, a point to go back to on the same disk, not a backup: the
Sunday backups are in [Backup and restore](backup-restore.md).

```
sudo pct listsnapshot 200
sudo qm listsnapshot 101
sudo lvs | grep -E "vm-(101|200)"                         # the snap_..._pre-update volumes and their size
```

Delete it once the update has proved good, after a few days of normal use and the next Sunday backup. A snapshot grows
with every block the guest changes, and while it exists, deleted files inside the guest free nothing on the host (see
[Disk space](disk-space.md)):

```
sudo pct delsnapshot 200 pre-update
sudo qm delsnapshot 101 pre-update
```

## Undo an update of a guest

The guest's disk goes back to the moment before the update; everything written since is lost.

```
sudo pct rollback 200 pre-update
sudo pct start 200

sudo qm rollback 101 pre-update                           # the VM is stopped by the rollback
sudo qm start 101
```

Roll the workstation back from here or from the web UI, never from the workstation itself.

## Reboot the host

Needed when the update reports `pve: reboot needed (kernel … is installed, … runs)`. Every guest goes down with
it: DNS from `pihole` stops for about two minutes, and the workstation session ends.

1. Save and close the work on the workstation.
2. Check that every guest starts with the host (`onboot: 1`); `pihole` starts first (`startup: order=10,up=10`):

   ```
   sudo qm config 101 | grep onboot
   sudo qm config 102 | grep onboot
   sudo pct config 200 | grep -E "onboot|startup"
   ```

3. Reboot. The host shuts the guests down cleanly first (the VM through its guest agent):

   ```
   sudo reboot
   ```

4. After two or three minutes, from the workstation:

   ```
   ssh pve uname -r                                        # the new kernel
   ssh pve sudo pct status 200                             # status: running
   dig @192.168.0.21 google.com +short                     # DNS answers
   ansible-playbook ansible/playbooks/update.yml --check --diff   # every host: reboot not needed
   ```

If the host does not come back up on the new kernel, choose the previous kernel in the boot menu at the host's
console, then keep it until the problem is understood:

```
proxmox-boot-tool kernel list
sudo proxmox-boot-tool kernel pin <previous-version>
sudo proxmox-boot-tool kernel unpin                       # once the new kernel is fixed
```

Proxmox keeps the running kernel and the newest ones on `autoremove`, so the previous kernel is still installed after
an update.
