# Hosts

Every machine of the lab. Guests are named by the service they run; Proxmox commands take the VMID.

| Host | Kind | VMID | Address | Runs |
|---|---|---|---|---|
| [`pve`](pve.md) | Proxmox VE 9 on a Lenovo ThinkCentre M720q, node `proxmox` | — | 192.168.0.20 | the guests, the backups |
| [`pihole`](pihole.md) | LXC container, Ubuntu 24.04 | 200 | 192.168.0.21 | Pi-hole and Unbound: DNS for the LAN |
| [`workstation`](workstation.md) | VM, Ubuntu 24.04 | 101 | 192.168.0.150 | Ansible, Docker, the documentation sites |
| [`docker-01`](docker-01.md) | VM, Ubuntu 24.04 | 102 | 192.168.0.22 | Docker: every container of the lab |

The router is at 192.168.0.1. Each host has its own page, with the same sections: hardware, storage, network, guests,
services, backup, firewall.
