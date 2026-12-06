# Host quirks

## `/tmp` is in memory

On Proxmox 9 (Debian 13) `/tmp` is a `tmpfs`: files there take RAM. The old sync script copied the archives there and
never removed them — 5.7 GiB of RAM until a reboot. Large temporary files belong on a disk, removed when the script
ends.

## The Perl locale warning

`pct` and `qm` are written in Perl. The workstation sends its `LC_*=pl_PL.UTF-8` over SSH (`SendEnv` on the client,
`AcceptEnv` on the host), the host has only `en_US.UTF-8`, and Perl warns `Setting locale failed` before it falls
back to English. It is harmless; generating `pl_PL.UTF-8` on the host is in `ideas.md`.
