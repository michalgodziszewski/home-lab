# home-lab

A home lab built to learn infrastructure as code: one Proxmox VE host today, a Kubernetes cluster of five small
computers in a 10-inch rack in the long run. Every machine is configured by Ansible from this repository, every change
goes through a pull request checked by CI, and every part is documented, one topic per page.

## The hardware

One Lenovo ThinkCentre M720q, a 1-litre desktop computer: an Intel Core i5-8400T (6 cores), 32 GB of memory, a 256 GB
NVMe disk for the system and the guests, and a 256 GB SATA disk for backups and templates.

## The machines

| Machine | Kind | Address | Role |
|---|---|---|---|
| [`pve`](docs/hosts/pve.md) | Proxmox VE 9 | 192.168.0.20 | runs the guests and backs them up every Sunday |
| [`pihole`](docs/hosts/pihole.md) | LXC container 200 | 192.168.0.21 | DNS for the home network: Pi-hole with Unbound |
| [`workstation`](docs/hosts/workstation.md) | VM 101 | 192.168.0.150 | the desktop the work is done on; runs Ansible and the documentation sites |
| [`docker-01`](docs/hosts/docker-01.md) | VM 102 | 192.168.0.22 | Docker with Compose: every container of the lab |

```mermaid
flowchart TB
    internet(("Internet")) --- router["Router 192.168.0.1"]
    router --- house["Devices of the house"]
    router --- vmbr0
    subgraph pve["pve · Proxmox VE"]
        vmbr0["vmbr0, the virtual switch"]
        vmbr0 --- pihole["pihole · DNS"]
        vmbr0 --- workstation["workstation · Ansible, docs"]
        vmbr0 --- docker01["docker-01 · containers"]
        nvme[("NVMe · the disks of the guests")] -.->|Sunday backup| sata[("SATA · backups")]
    end
    sata -.->|pihole, encrypted| drive[("Google Drive")]
```

The addresses are private ones of the home network; no machine is reachable from the Internet.

## The stack

| Part | What it does |
|---|---|
| Proxmox VE | the hypervisor: VMs and LXC containers, their backups, the firewall in front of each guest |
| Ansible | the state of every machine as code: users and SSH keys, updates, the Proxmox settings, Docker |
| Docker and Compose | the services of the lab, one stack per service on `docker-01` |
| Pi-hole and Unbound | names for the whole house, ads blocked, answers found without an outside resolver |
| VitePress | the documentation in `docs/`, served as a site in the home network |
| GitHub Actions | the checks of every pull request |

## How it is managed

- **From the workstation, by Ansible.** A playbook is first run with `--check --diff` to show what it would change; the
  real run follows, then a second one that must report `changed=0`.
- **By pull requests.** `trunk` is protected: no direct push, no force push. A pull request is merged only when CI has
  passed: `gitleaks` scans its commits for secrets, `yamllint` and `ansible-lint` check the code, and the documentation
  must build.
- **No secrets in Git.** They live in an ignored `.env` and in a password manager; `.env.example` holds only their
  names. Public SSH keys and the private addresses of the home network are shown on purpose.

## The documentation

Everything about the lab is in [`docs/`](docs/README.md): the hosts, the network, the firewall, the backups and the
runbooks for updates, SSH keys and disk space. It reads on GitHub as Markdown; at home it is a site with a sidebar,
search and drawn diagrams. Start with [The lab today](docs/lab/current.md).

## Where it is going

Next come a reverse proxy (Traefik with a wildcard certificate) and a VPN (Tailscale) on `docker-01`, an update
strategy for the containers, then monitoring (Grafana), Home Assistant and Jenkins. In the long run: five ThinkCentre
computers in a 12U mini rack, joined into a Kubernetes (k3s) cluster, with a small screen showing their statistics. See
[The target rack](docs/lab/target.md).

## Layout

| Path | Contents |
|---|---|
| `ansible.cfg`, `ansible/` | Ansible settings, the inventory of the machines, playbooks and roles |
| `docs/` | the documentation, one topic per page; how to write it and run it: `docs/README.md` |
| `.github/workflows/` | the CI checks of pull requests |
| `ideas.md` | ideas not planned yet |
| `.env.example` | the names of the secrets; the values go to the ignored `.env` |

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

The machines accept the lab's SSH key `~/.ssh/home-lab_ed25519`; adding or revoking a key is in the runbook
[SSH keys](docs/runbooks/ssh-keys.md).

The checks, the same as in CI, before every commit:

```
. .venv/bin/activate && yamllint . && ansible-lint && npm run build --prefix docs
```
