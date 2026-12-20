# Ideas

Ideas that came up during the work and are not planned yet. A planned idea moves to the roadmap of ai-system
(`context/roadmaps/home-lab-build.md`).

- Replace OpenVPN on the router with Tailscale or WireGuard; Cloudflare Tunnel only for what must be public.
- A new router with VLANs: separate networks for the lab, the home devices and guests.
- DHCP reservations on the router, so firewall rules can name single devices instead of the whole LAN.
- A second Pi-hole, so the LAN keeps DNS when one is down.
- VMs and containers as code with OpenTofu and the Proxmox provider, built from the cloud-init templates.
- An off-site backup of the workstation VM once the Google Drive is enlarged.
- Generate the `pl_PL.UTF-8` locale on the Proxmox host (`community.general.locale_gen`): the workstation sends
  `LC_*=pl_PL.UTF-8` over SSH (`SendEnv`/`AcceptEnv`), and every `pct`/`qm` call prints a Perl locale warning.
- An `ansible-run` skill in ai-system: check and diff first, the user's yes, the run, a second run for idempotency.
- Use the Mikrus VPS as an outside watcher and helper; its role is decided when monitoring (step 6) is planned.
  Strongest fit: Uptime Kuma that sees the whole house go offline, healthchecks pinged by backups and cron jobs, and
  ntfy for alerts on the phone. Other options: an off-site target for encrypted backups (restic), a WireGuard or
  Headscale node for remote access, a public reverse proxy over a tunnel, public documentation sites, a webhook relay
  for Jenkins, a hardening playground and a remote target for the Ansible playbooks. Not for the platform's
  production or Jenkins (too little memory). Its plan (memory, disk, IPv4 or IPv6 only) is to be checked first.
