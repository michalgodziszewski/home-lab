<script setup>
import TargetRack from './diagrams/TargetRack.vue';
</script>

# The target rack

Where the lab is going: five small computers in one mini rack, joined into a Kubernetes cluster, and a screen that shows
how they are doing. **This is a plan.** Only the parts with a solid frame exist today; the machines are added one by one,
as the budget allows. What runs now is on the page [The lab today](current.md).

<TargetRack />

A mini rack is 10 inches wide, about half of a server rack, and is measured in units of 4.4 cm (1U). A computer like the
M720q is 18 cm wide and a little over 3 cm high, so one fits on each shelf and takes one unit. The drawing is a rack of
12 units, about 64 cm high, 28 cm wide and 26 cm deep. One unit stays free: every computer has its own power brick, and
warm air needs a way out.

## What is there and what is missing

| Part | Today | Target |
|---|---|---|
| Computers | one, `pve` | five of the same model, ThinkCentre M720q |
| What they run | Proxmox with three guests | Kubernetes: programs are spread over the machines and move when one of them fails |
| Screen | none | 2U, statistics from Grafana |
| Router | TP-Link | one that can split the home into separate networks (VLANs): the lab, the devices of the house, the guests |
| Switch and patch panel | none in the lab | one port for each machine, the cables in order |
| Power | no protection | a UPS: on a power cut the machines have time to shut down cleanly |
| DNS | one `pihole` | two, so that a break of one is not noticed |

**Why five computers.** Three machines steer the cluster and agree by majority, so it survives the loss of one of them.
The other two only run programs. A sixth would add power, not safety.

**Why a Raspberry Pi behind the screen.** The screen is needed most when the cluster is down, so what draws the picture is
not a part of the cluster.

## What to buy

The same model everywhere: the same parts, shelves and instructions. Refurbished ones come with 16 GB of memory and a
256 GB disk for less than the memory and a bigger disk cost alone, so they are bought complete and extended only when
something runs out.

| Computer | Memory | NVMe disk | When it runs out |
|---|---|---|---|
| 1, `pve` | 32 GB, as now | 256 GB, as now | a 1 TB disk, the first one to buy: every new guest lands here |
| 2–5 | 16 GB | 256 GB | 32 GB of memory, a 1 TB disk |

Check in an offer:

- the power supply is included;
- the disk is NVMe, not SATA;
- the 16 GB are one module, so the second slot is free for another;
- not the version with 8 GB: adding memory costs more than the difference.

There is one slot for an NVMe disk, so a bigger disk replaces the old one; go straight to 1 TB.

## The way there

The steps before the new machines are done on `pve`, as ordinary guests. They are worth having with one computer too:

1. a VM for programs in Docker containers;
2. a reverse proxy: every service under its own name with HTTPS, instead of an address and a port;
3. Home Assistant;
4. monitoring with Grafana and alerts; the screen makes sense only after it;
5. a VPN on the Proxmox side, in place of OpenVPN on the router;
6. better backups: an off-site copy of more guests, and of the host's own configuration.

## Not decided yet

- whether Proxmox stays under Kubernetes or gives way to it;
- the models of the rack, the screen, the switch, the router and the UPS.
