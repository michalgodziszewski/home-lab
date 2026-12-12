# Security

How the lab is closed. The rules themselves live in the repository and are applied by Ansible.

- [Firewall](firewall.md) — the open ports of every machine, changing them, getting back in after a lock-out

Every machine has the user `michal`, who logs in with an SSH key and has `sudo` without a password. SSH accepts no
passwords; `root` logs in with a key on the Proxmox host only. From outside the home, access goes through the
router's OpenVPN.
