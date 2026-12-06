# `become`

Ansible logs in as `michal` and becomes root with `sudo` only where it is needed: `become: true` on the play, or
`-b` on an ad-hoc command.

```
.venv/bin/ansible pve -m command -a whoami       # michal
.venv/bin/ansible pve -b -m command -a whoami    # root
```

| Option | Asks for | When |
|---|---|---|
| `-K` (`--ask-become-pass`) | the `sudo` password | `sudo` still needs one; used once on `pihole` to bootstrap |
| `-k` (`--ask-pass`) | the SSH password | never in the lab: every login uses a key |

The password typed for `-K` stays in memory for that run only.
