# What Ansible is

Ansible manages machines from one place — here the workstation VM. It connects over SSH, sends a small Python
program to the machine, runs it and reads the result. The managed machines need only SSH and Python; nothing is
installed on them.

You describe the **state** you want ("the package is installed", "the user exists"), not the steps to get there.
That is why the same thing can run many times: when the state is already right, Ansible changes nothing.

## Where it is installed

In the repository's own Python environment, `.venv/`, with the versions fixed in `requirements.txt`:

```
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/ansible --version
```

`--version` also prints `config file`: the `ansible.cfg` of the repository, read when you run Ansible from the
repository's directory.

## `ansible.cfg`

| Setting | Meaning |
|---|---|
| `inventory` | where the list of machines is, so no command needs `-i` |
| `private_key_file` | log in with the lab's key `~/.ssh/home-lab_ed25519` |
| `interpreter_python = auto_silent` | find Python on each machine without a warning |
| `result_format = yaml` | print results as readable YAML |
| `pipelining` | fewer SSH connections per task, so faster |
