# Ideas

Ideas that came up during the work and are not planned yet. A planned idea moves to the roadmap of ai-system
(`context/roadmaps/home-lab-build.md`).

- Replace OpenVPN on the router with Tailscale or WireGuard; Cloudflare Tunnel only for what must be public.
- A new router with VLANs: separate networks for the lab, the home devices and guests.
- DHCP reservations on the router, so firewall rules can name single devices instead of the whole LAN.
- A second Pi-hole, so the LAN keeps DNS when one is down.
- VMs and containers as code with OpenTofu and the Proxmox provider, built from the cloud-init templates.
- A mini rack for the target six machines, the router, a switch and power; a UPS.
- An off-site backup of the workstation VM once the Google Drive is enlarged.
- Generate the `pl_PL.UTF-8` locale on the Proxmox host (`community.general.locale_gen`): the workstation sends
  `LC_*=pl_PL.UTF-8` over SSH (`SendEnv`/`AcceptEnv`), and every `pct`/`qm` call prints a Perl locale warning.
- An `ansible-run` skill in ai-system: check and diff first, the user's yes, the run, a second run for idempotency.
