# Home lab

The home lab: a Proxmox VE host with its guests today, a Kubernetes cluster of five machines in a mini rack in the
long run. Everything here describes the lab as it is now; how it got there is in the change documents and in Git.

## Sections

- [Lab](lab/README.md) — the current and the target view, the network
- [Hosts](hosts/README.md) — one page per machine
- [Security](security/README.md) — the firewall, access, the expected ports
- [Runbooks](runbooks/README.md) — what to do when: backups, restores, updates

The tools the lab uses — SSH, Ansible, Proxmox, systemd, Bash — are explained on the lab's own examples in the
learning site, [http://192.168.0.150:5175](http://192.168.0.150:5175/).

## Writing the documentation

- **One topic per page.** A page longer than about 150 lines is split into pages of their own topics.
- **The current state, not the history.** No task or change IDs in headings; a page is rewritten when the lab
  changes, not appended to.
- **One place for each fact.** A host page links to a runbook instead of repeating its steps.
- **Every folder has a `README.md`.** It is the folder's page and its index: the links to its pages and subfolders,
  in order, make the sidebar. A folder's own pages are linked from its index only, never with `../`.
- **The same sections on every host page**, so hosts can be compared.

To add a page: write `docs/<folder>/<name>.md` starting with one `#` title, and add its link to the folder's
`README.md` where it belongs in the order. A new folder needs its own `README.md` and a link to it from the parent's.

Links are relative paths to the `.md` file, as on GitHub: `[Backups](../proxmox/backups.md)`. Angle brackets and
double curly braces in prose are read as HTML and as Vue by the site: put such text in backticks.

## The site

`docs/` is its own npm package, served by [VitePress](https://vitepress.dev/) from the workstation VM on port 5174
(the Learning Platform's documentation uses 5173):

```bash
npm ci --prefix docs
npm run dev:lan --prefix docs      # http://192.168.0.150:5174/ in the whole home network, live reload
npm run build --prefix docs        # the static site; fails on a dead link
```

`npm run dev --prefix docs` serves it on `localhost` only. The port is fixed: when 5174 is taken, the server stops
instead of moving to another port. Open the site by its IP address; Vite refuses host names it does not know.
