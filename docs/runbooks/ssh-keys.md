# SSH keys

Who may log in as `michal` on every machine of the lab, how to let a new device in and how to shut out a lost one.
Ansible commands run on the workstation from the repository root with `.venv` active.

## How it works

The public keys allowed to log in are two lists in `ansible/inventory/group_vars/all.yml`:

- `base_user_pubkeys` — keys that may log in; the role `base` adds each one to `~/.ssh/authorized_keys` of `michal`
  on every host;
- `base_user_revoked_pubkeys` — keys that must not; `base` removes each one from the same file.

Only public keys are in the repository. A private key never leaves the device it was made on.

Taking a key out of `base_user_pubkeys` alone shuts nobody out: Ansible only adds the keys it lists and leaves any
other line in place. A key is shut out only by moving it to `base_user_revoked_pubkeys`. The role does not empty the
file to the list (`exclusive`) because that would also delete, without a word, keys added by hand or by cloud-init.

The role stops before it changes anything when `base_user_pubkeys` is empty or a key is in both lists.

| Key | Device | Passphrase | Why |
|---|---|---|---|
| `home-lab agent (michal@workstation)` | the workstation, `~/.ssh/home-lab_ed25519` | none | Ansible and the agent log in unattended |
| `michal@windows` | the Windows PC | yes | the user's own logins |

## Make a key on a new device

On Linux or macOS, and in PowerShell on Windows 10 and 11, which ship OpenSSH:

```
ssh-keygen -t ed25519 -C "michal@<device>"
```

Keep the default path and give a passphrase: the key on a laptop or a PC should be useless to whoever takes the
device. The comment after `-C` names the device in the list.

The line to copy is in the file ending in `.pub`:

```
cat ~/.ssh/id_ed25519.pub                                   # Linux, macOS
Get-Content $env:USERPROFILE\.ssh\id_ed25519.pub            # Windows PowerShell
```

It is one line, `ssh-ed25519 AAAA… michal@<device>`. It is not a secret: paste it, mail it or copy it with `scp`.
With PuTTY the key is a `.ppk` file: PuTTYgen shows the line under "Public key for pasting into OpenSSH
authorized_keys file".

## Let a device in

1. Add the line to `base_user_pubkeys`. A line longer than 120 characters fails `yamllint`; write it folded, the key
   on one line and the comment on the next:

   ```yaml
   base_user_pubkeys:
     - >-
       ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAA…
       michal@<device>
   ```

2. Run the role on every host:

   ```
   ansible-playbook ansible/playbooks/bootstrap.yml --check --diff
   ansible-playbook ansible/playbooks/bootstrap.yml --diff
   ```

3. From the new device: `ssh michal@192.168.0.22` (or any other host) logs in after asking for the passphrase.

## Shut out a lost device

1. Move its line from `base_user_pubkeys` to `base_user_revoked_pubkeys`.
2. Run `bootstrap.yml` as above. Each host reports `changed` for the removed key.
3. Check that the key is gone everywhere:

   ```
   ansible all -m ansible.builtin.command -a "grep -c '<part of the key>' /home/michal/.ssh/authorized_keys"
   ```

   Every host answers `0` (Ansible marks it as failed, because `grep` finds nothing).
4. Leave the line in `base_user_revoked_pubkeys` until every host has run the role: a machine that was off is
   cleaned on its next run. Then delete the line.

A device that may have been stolen also had its private key taken: never put that key back, make a new one.

## Change a key's passphrase

The passphrase protects the private key on its device only; the public key stays the same, so the list does not
change:

```
ssh-keygen -p -f ~/.ssh/id_ed25519
```
