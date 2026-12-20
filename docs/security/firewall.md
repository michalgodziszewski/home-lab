# Firewall

Which ports are open on every machine, where the rules live, how to change them, and how to get back in when a rule
cuts the access. Ansible commands run on the workstation from the repository root with `.venv` active; the rest on the
Proxmox host (`ssh pve`) unless a step says otherwise.

## Open ports

Only from the LAN, `192.168.0.0/24`. Every machine also answers ping. Everything else coming in is dropped;
everything going out is allowed.

| Machine | Port | Service |
|---|---|---|
| `pve` 192.168.0.20 | 22 | SSH |
| | 8006 | Proxmox web UI, with the consoles of the guests |
| `pihole` 192.168.0.21 | 22 | SSH |
| | 53 (UDP and TCP) | DNS |
| | 80, 443 | Pi-hole admin page |
| `workstation` 192.168.0.150 | 22 | SSH |
| | 3389, 3390 | RDP |
| | 4200 | Learning Platform |
| | 5173 | Learning Platform documentation |
| | 5174 | home lab documentation |
| | 5175 | learning site |
| `docker-01` 192.168.0.22 | 22 | SSH |

An open port shows as open in a scan only while a program listens on it.

## How it works

Proxmox filters the traffic on the host, before it reaches a guest, so a guest needs no firewall of its own and a new
program on the workstation is not visible in the LAN until its port is on the list.

| File on the host | What it holds |
|---|---|
| `/etc/pve/firewall/cluster.fw` | the main switch and the default policy: in `DROP`, out `ACCEPT` |
| `/etc/pve/local/host.fw` | the rules of the host |
| `/etc/pve/firewall/101.fw` | the rules of `workstation` |
| `/etc/pve/firewall/102.fw` | the rules of `docker-01` |
| `/etc/pve/firewall/200.fw` | the rules of `pihole` |

- The role `proxmox_firewall` writes all five from the lists in `ansible/inventory/host_vars/pve.yml`. A change made in
  the web UI is overwritten by the next run.
- `host.fw` ends with `IN DROP`. Without it Proxmox opens 3128 (SPICE), 5900–5999 and 60000–60050 to the LAN by
  itself; rules are read from the top, so this one comes first.
- A guest's rules work only when its network card has `firewall=1` (`sudo qm config 101 | grep net0`).
- The workstation gets its address by DHCP; Proxmox lets the router's answer through by default.
- `rpcbind` (port 111) is off on the host: only NFS needs it, and the lab has none.

## Open or close a port

1. Edit the list of the machine in `ansible/inventory/host_vars/pve.yml`, and the table above:

   ```yaml
   proxmox_firewall_guest_ports:
     101:
       - {port: 8080, proto: tcp, service: what listens there}
   ```

2. Arm the rollback below when the change touches SSH or the web UI.
3. Show the change, apply it, and run it again, which must report `changed=0`:

   ```
   ansible-playbook ansible/playbooks/proxmox.yml --limit pve --check --diff
   ansible-playbook ansible/playbooks/proxmox.yml --limit pve --diff
   ```

4. Check from another machine with a new connection: an open one keeps working whatever the rules say.

A new guest gets its own list under its VMID.

## Arm a rollback first

A copy of the rules and a timer that puts it back after ten minutes, in case the new rules lock everyone out. Keep a
shell open in the web UI as well (node `proxmox` → Shell).

```
sudo mkdir -p /root/fw-before
sudo sh -c 'cp /etc/pve/firewall/*.fw /etc/pve/local/host.fw /root/fw-before/'
sudo systemd-run --unit=fw-rollback --on-active=10min sh -c \
  'cd /root/fw-before && cp host.fw /etc/pve/local/ && cp cluster.fw [0-9]*.fw /etc/pve/firewall/'

sudo systemctl start fw-rollback.service                  # roll back now
sudo systemctl stop fw-rollback.timer                     # the access works: keep the new rules
```

## Locked out

At the host's own console (keyboard and screen), or in a shell that is still open:

```
sudo pve-firewall stop                                    # every rule off, until `pve-firewall start` or a reboot
```

Then correct the list, run the playbook and start the firewall again with `sudo pve-firewall start`.

## Check the rules

```
sudo pve-firewall status                                  # enabled/running
sudo iptables -S tap101i0-IN                              # the rules in force for the workstation
```

A scan shows what the LAN really sees. Run it from another machine than the one scanned: traffic of a machine to itself
does not pass the firewall.

```
sudo nmap -p- 192.168.0.20 192.168.0.21                   # on the workstation
```
