<script setup lang="ts">
import { withBase } from 'vitepress';
</script>

<template>
  <div class="diagram" tabindex="0" role="region" aria-label="Diagram of the current lab, scrolls sideways">
    <svg viewBox="0 0 760 740" role="group" aria-labelledby="current-lab-title">
      <title id="current-lab-title">
        The current lab: the router joins the Internet, the devices of the house and the host pve, which runs pihole,
        workstation and docker-01 and keeps their backups
      </title>
      <defs>
        <marker id="current-lab-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M0 0 10 5 0 10z" class="diagram__arrow" />
        </marker>
      </defs>

      <g>
        <rect x="290" y="8" width="180" height="54" rx="27" class="diagram__box" />
        <text x="380" y="40" class="diagram__name diagram__name--center">Internet</text>
      </g>
      <g>
        <rect x="550" y="8" width="200" height="54" rx="8" class="diagram__box" />
        <text x="650" y="31" class="diagram__name diagram__name--center">Google Drive</text>
        <text x="650" y="50" class="diagram__text diagram__text--center">pihole only, encrypted</text>
      </g>
      <g>
        <rect x="290" y="100" width="180" height="54" rx="8" class="diagram__box" />
        <text x="380" y="123" class="diagram__name diagram__name--center">Router</text>
        <text x="380" y="142" class="diagram__text diagram__text--center">192.168.0.1</text>
      </g>
      <g>
        <rect x="10" y="100" width="180" height="54" rx="8" class="diagram__box" />
        <text x="100" y="123" class="diagram__name diagram__name--center">Devices of the house</text>
        <text x="100" y="142" class="diagram__text diagram__text--center">addresses by DHCP</text>
      </g>

      <a :href="withBase('/hosts/pve.html')" class="diagram__link">
        <rect x="10" y="190" width="680" height="540" rx="12" class="diagram__host" />
        <text x="30" y="219" class="diagram__name">pve</text>
        <text x="30" y="238" class="diagram__text">192.168.0.20 · ThinkCentre M720q, Proxmox VE</text>
      </a>
      <g class="diagram__line">
        <path d="M380 62V100M190 127H290M380 154V250M150 274V306M485 274V306M285 274V466" />
        <path d="M280 660H414" class="diagram__line--copy" marker-end="url(#current-lab-arrow)" />
        <path d="M670 660H725V68" class="diagram__line--copy" marker-end="url(#current-lab-arrow)" />
      </g>

      <rect x="30" y="250" width="640" height="24" rx="6" class="diagram__bridge" />
      <text x="50" y="267" class="diagram__text">vmbr0, the virtual switch</text>

      <a :href="withBase('/hosts/pihole.html')" class="diagram__link">
        <rect x="30" y="306" width="240" height="140" rx="8" class="diagram__box diagram__box--guest" />
        <text x="46" y="332" class="diagram__name">pihole</text>
        <text x="46" y="352" class="diagram__text">192.168.0.21 · container 200</text>
        <text x="46" y="384" class="diagram__text diagram__text--strong">Pi-hole: DNS of the house</text>
        <text x="46" y="406" class="diagram__text diagram__text--strong">Unbound: finds the answers</text>
      </a>
      <a :href="withBase('/hosts/workstation.html')" class="diagram__link">
        <rect x="300" y="306" width="370" height="140" rx="8" class="diagram__box diagram__box--guest" />
        <text x="316" y="332" class="diagram__name">workstation</text>
        <text x="316" y="352" class="diagram__text">192.168.0.150 · VM 101</text>
        <text x="316" y="384" class="diagram__text diagram__text--strong">Desktop, the code, Docker</text>
        <text x="316" y="406" class="diagram__text diagram__text--strong">Ansible: manages every machine</text>
        <text x="316" y="428" class="diagram__text diagram__text--strong">Documentation sites: 5173, 5174, 5175</text>
      </a>
      <a :href="withBase('/hosts/docker-01.html')" class="diagram__link">
        <rect x="170" y="466" width="300" height="110" rx="8" class="diagram__box diagram__box--guest" />
        <text x="186" y="492" class="diagram__name">docker-01</text>
        <text x="186" y="512" class="diagram__text">192.168.0.22 · VM 102</text>
        <text x="186" y="544" class="diagram__text diagram__text--strong">Docker with Compose</text>
        <text x="186" y="566" class="diagram__text diagram__text--strong">every container of the lab</text>
      </a>

      <g>
        <rect x="30" y="616" width="250" height="88" rx="8" class="diagram__box" />
        <text x="46" y="642" class="diagram__name">NVMe disk, 256 GB</text>
        <text x="46" y="665" class="diagram__text">the system of the host</text>
        <text x="46" y="685" class="diagram__text">the disks of the guests</text>
      </g>
      <g>
        <rect x="420" y="616" width="250" height="88" rx="8" class="diagram__box" />
        <text x="436" y="642" class="diagram__name">SATA disk, 256 GB</text>
        <text x="436" y="665" class="diagram__text">the 2 newest backups of each guest</text>
        <text x="436" y="685" class="diagram__text">the templates of new guests</text>
      </g>
      <text x="347" y="650" class="diagram__text diagram__text--center">Sunday 03:00</text>
      <text x="347" y="680" class="diagram__text diagram__text--center">backup</text>
      <text x="738" y="380" class="diagram__text diagram__text--center" transform="rotate(90 738 380)">Sunday 04:00, copy</text>
    </svg>
  </div>
</template>

<style scoped src="./diagram.css"></style>
