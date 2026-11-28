# home-lab

Configuration, documentation and ideas of the home lab: a Proxmox VE host today, a Kubernetes cluster of six
machines in the long run. Managed with Ansible from the workstation VM.

## Layout

| Path | Contents |
|---|---|
| `ansible.cfg`, `ansible/` | Ansible settings, the inventory of the machines, playbooks and roles |
| `docs/` | documentation of the lab; `docs/learning/` explains the tools as the lab uses them |
| `ideas.md` | ideas not planned yet |
| `.env.example` | the names of the secrets; the values go to the ignored `.env` and to Bitwarden |

## Getting started

On Linux, or in WSL on Windows (Ansible does not run on Windows itself):

```
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/ansible-galaxy collection install -r requirements.yml
cp .env.example .env
.venv/bin/ansible all -m ping
```

The machines accept the lab's SSH key `~/.ssh/home-lab_ed25519`; see `docs/learning/ssh.md`.
