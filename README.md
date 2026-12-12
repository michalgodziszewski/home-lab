# home-lab

Configuration, documentation and ideas of the home lab: a Proxmox VE host today, a Kubernetes cluster of five
machines in the long run. Managed with Ansible from the workstation VM.

## Layout

| Path | Contents |
|---|---|
| `ansible.cfg`, `ansible/` | Ansible settings, the inventory of the machines, playbooks and roles |
| `docs/` | documentation of the lab, one topic per page, served as a site on port 5174; how to write it and run it: `docs/README.md` |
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
npm ci --prefix docs
```

The machines accept the lab's SSH key `~/.ssh/home-lab_ed25519`; how SSH keys work is explained in the learning site
(`http://192.168.0.150:5175/linux/ssh/keys`).

The checks, before every commit:

```
. .venv/bin/activate && yamllint . && ansible-lint && npm run build --prefix docs
```
