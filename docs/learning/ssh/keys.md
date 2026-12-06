# SSH keys

## A key pair

An SSH key is a pair of files:

- the **private key** (`~/.ssh/home-lab_ed25519`) stays on the machine it was made on and is never copied or shown;
- the **public key** (`~/.ssh/home-lab_ed25519.pub`) is safe to share; a machine that should let you in keeps it
  in `~/.ssh/authorized_keys` of the user you log in as.

When you connect, the server asks you to prove you hold the private key that belongs to one of the public keys it
has. The private key never travels over the network, and there is no password to guess or steal.

## What the lab uses

| Key | Where it lives | Used for |
|---|---|---|
| `~/.ssh/home-lab_ed25519` | the workstation VM only | the agent and Ansible logging in to the lab |
| the user's personal key `~/.ssh/id_ed25519` | the user's machines | GitHub and the user's own logins |

A separate key for the lab can be revoked by removing one line from `authorized_keys`, without touching anything
else. It has no passphrase, because Ansible must log in without anyone typing; it is protected by living only on
the workstation VM, readable only by `michal` (mode `600`).

## How the lab's key was set up

1. Made the key on the workstation:

   ```
   ssh-keygen -t ed25519 -f ~/.ssh/home-lab_ed25519 -N "" -C "home-lab agent (michal@workstation)"
   ```

   `-t ed25519` is the key type (modern, short, fast); `-f` the file; `-N ""` an empty passphrase; `-C` a comment
   that tells you later whose key a line in `authorized_keys` is.

2. Added the public key to `root` on the Proxmox host by hand, from the web UI's Shell — the one step that needs a
   human, because no key worked there yet.

3. Added it to `michal` in the Pi-hole container from the host with `pct exec 200`, which runs a command inside
   container 200 without SSH.

## Check it yourself

```
ssh -i ~/.ssh/home-lab_ed25519 root@192.168.0.20 hostname
ssh -i ~/.ssh/home-lab_ed25519 michal@192.168.0.21 hostname
```

Each prints the machine's name without asking for a password.
