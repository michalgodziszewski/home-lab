# Network

One flat home network, shared by the lab and the computers, phones and tablets of the house. This page says who has which
address and name, how a name becomes an address, and how to get in from outside.

## Addresses

The network is `192.168.0.0/24`: every address from 192.168.0.1 to 192.168.0.254.

| Address | Machine | Given by |
|---|---|---|
| 192.168.0.1 | the TP-Link router: the way to the Internet, DHCP, OpenVPN | the router's own settings |
| 192.168.0.20 | [`pve`](../hosts/pve.md) | `/etc/network/interfaces` on the host |
| 192.168.0.21 | [`pihole`](../hosts/pihole.md) | the container's configuration in Proxmox |
| 192.168.0.22 | [`docker-01`](../hosts/docker-01.md) | cloud-init in Proxmox (`ipconfig0`) |
| 192.168.0.150 | [`workstation`](../hosts/workstation.md) | the router, always the same |

- **1–150 are static**: kept for machines that must be found under the same address every time. A new machine of the lab
  takes a free one from here.
- **The rest** goes to the computers, phones and tablets by **DHCP**: a device that joins asks the router for an address
  and gets one on loan, for two hours at a time, renewed while it stays. Its address may change, so the firewall rules
  name the whole network and not single devices.

The ports open on every machine are on the page [Firewall](../security/firewall.md).

## Names

| Name | Address |
|---|---|
| `router.michtron.com` | 192.168.0.1 |
| `proxmox.michtron.com` | 192.168.0.20 |
| `pihole.michtron.com` | 192.168.0.21 |

These names live only in Pi-hole; nobody outside the house can ask for them. The domain `michtron.com` itself is kept at
Cloudflare. The workstation and `docker-01` have no name yet: use their addresses.

## How a name becomes an address

Together with an address, the router hands every device two DNS servers: `192.168.0.21` and `1.1.1.1`.

1. A device asks `pihole`: what is the address of `example.org`?
2. Pi-hole looks at its blocklists. A name on a list gets `0.0.0.0`, an address that leads nowhere, and the
   advertisement does not load.
3. A name of the lab, or one asked a moment ago, is answered at once from memory.
4. Anything else goes to Unbound, in the same container. It asks the root servers who knows `.org`, then those who knows
   `example.org`, and checks the signatures when the domain is signed.
5. The answer goes back to the device, and stays in memory for the next one.

The first question for a name takes tens of milliseconds, the next ones none.

### The second server

`1.1.1.1` belongs to Cloudflare and keeps the Internet working when `pihole` is down. It has a price:

- a device may ask it at any time, not only when `pihole` is silent; such a question is not blocked and Cloudflare sees
  it;
- it does not know the names of the lab, so `proxmox.michtron.com` sometimes fails although Pi-hole works.

A second Pi-hole in place of `1.1.1.1` would remove both.

```
dig example.org @192.168.0.21 +short                      # ask Pi-hole
dig example.org @1.1.1.1 +short                           # ask the second server
resolvectl status ens18                                   # on the workstation: the servers it uses
```

## From outside

No port of a lab machine is meant to be reachable from the Internet. The way in is OpenVPN on the router: a connected
device works as if it were at home. The machines let in only addresses of `192.168.0.0/24`, so when the VPN connects but
nothing answers, check first which address the device got.
