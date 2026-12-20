<script setup>
import CurrentLab from './diagrams/CurrentLab.vue';
</script>

# The lab today

One physical computer, `pve`, runs three guests. Click a machine to open its page.

<CurrentLab />

- **Solid lines** are the network. The guests join it through `vmbr0`, so every machine of the house sees them like any
  other computer. Addresses, names and the way of a DNS question: [Network](network.md).
- **Dashed lines** are the copies made every Sunday: every guest to the second disk of the host, then `pihole` to Google
  Drive. Details: [Backup and restore](../runbooks/backup-restore.md).
- The firewall of Proxmox stands in front of `pve` and each guest: [Firewall](../security/firewall.md).

## What depends on what

| When this is down | This stops |
|---|---|
| the router | the Internet, and the network between the devices that go through it |
| `pve` | every guest |
| `pihole` | blocking and the names of the lab; the Internet works through the second DNS server |
| `workstation` | the work, Ansible and the documentation sites; the rest of the house notices nothing |
| `docker-01` | the containers; none runs yet, so nothing stops |
