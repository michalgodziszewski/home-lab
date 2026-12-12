<script setup lang="ts">
import { withBase } from 'vitepress';

const unit = 44;
const top = (position: number) => 26 + (position - 1) * unit;
const firstShelf = 6;
const planned = [2, 3, 4, 5];
const ports = Array.from({ length: 8 }, (_, index) => 178 + index * 16);
const charts = [
  { x: 70, line: 'M0 34 12 26 24 30 36 14 48 20 60 8' },
  { x: 152, line: 'M0 30 12 32 24 18 36 24 48 22 60 26' },
  { x: 234, line: 'M0 12 12 16 24 12 36 28 48 24 60 32' },
];
</script>

<template>
  <div class="diagram" tabindex="0" role="region" aria-label="Diagram of the target mini rack, scrolls sideways">
    <svg viewBox="0 0 760 580" role="group" aria-labelledby="target-rack-title">
      <title id="target-rack-title">
        The target 10-inch mini rack of 12 units from the front: a patch panel, a switch, the router, a screen with
        statistics, five small computers one above the other, a free unit and a power strip, with a UPS next to the rack;
        only the router and the first computer exist today
      </title>

      <rect x="40" y="10" width="292" height="554" rx="10" class="diagram__host" />

      <g>
        <rect x="58" :y="top(1)" width="256" height="38" rx="4" class="diagram__box diagram__box--planned" />
        <text x="70" :y="top(1) + 24" class="diagram__text">patch panel</text>
        <rect v-for="x in ports" :key="x" :x="x" :y="top(1) + 13" width="11" height="11" rx="2" class="diagram__bridge" />
      </g>
      <g>
        <rect x="58" :y="top(2)" width="256" height="38" rx="4" class="diagram__box diagram__box--planned" />
        <text x="70" :y="top(2) + 25" class="diagram__name">Switch</text>
        <rect v-for="x in ports" :key="x" :x="x" :y="top(2) + 13" width="11" height="11" rx="2" class="diagram__bridge" />
      </g>
      <g>
        <rect x="58" :y="top(3)" width="256" height="38" rx="4" class="diagram__box diagram__box--guest" />
        <text x="70" :y="top(3) + 25" class="diagram__name">Router</text>
        <text x="302" :y="top(3) + 24" class="diagram__text diagram__text--end">TP-Link, to be replaced</text>
      </g>

      <g>
        <rect x="58" :y="top(4)" width="256" height="82" rx="4" class="diagram__box diagram__box--planned" />
        <g v-for="chart in charts" :key="chart.x" :transform="`translate(${chart.x} ${top(4) + 14})`">
          <rect width="68" height="54" rx="3" class="diagram__bridge" />
          <path :d="chart.line" transform="translate(4 7)" class="diagram__chart" />
        </g>
      </g>

      <a :href="withBase('/hosts/pve.html')" class="diagram__link">
        <rect x="83" :y="top(firstShelf)" width="206" height="35" rx="4" class="diagram__box diagram__box--guest" />
        <text x="95" :y="top(firstShelf) + 23" class="diagram__name">1 · pve</text>
        <text x="277" :y="top(firstShelf) + 22" class="diagram__text diagram__text--end">M720q, 32 GB</text>
      </a>
      <g v-for="number in planned" :key="number">
        <rect
          x="83"
          :y="top(firstShelf + number - 1)"
          width="206"
          height="35"
          rx="4"
          class="diagram__box diagram__box--planned"
        />
        <text x="95" :y="top(firstShelf + number - 1) + 23" class="diagram__name">{{ number }}</text>
        <text x="277" :y="top(firstShelf + number - 1) + 22" class="diagram__text diagram__text--end">
          M720q, 16 GB
        </text>
      </g>
      <path
        v-for="number in 5"
        :key="number"
        :d="`M58 ${top(firstShelf + number - 1) + 38}H314`"
        class="diagram__line"
      />

      <text x="186" :y="top(11) + 24" class="diagram__text diagram__text--center">free: power bricks, air</text>
      <g>
        <rect x="58" :y="top(12)" width="256" height="38" rx="4" class="diagram__box diagram__box--planned" />
        <text x="70" :y="top(12) + 24" class="diagram__text">power strip</text>
      </g>
      <path :d="`M314 ${top(12) + 19}H400`" class="diagram__line" />
      <g>
        <rect x="400" :y="top(12) - 24" width="240" height="64" rx="8" class="diagram__box diagram__box--planned" />
        <text x="416" :y="top(12) + 3" class="diagram__name">UPS, next to the rack</text>
        <text x="416" :y="top(12) + 24" class="diagram__text">time to shut down cleanly</text>
      </g>

      <path
        :d="`M346 ${top(1)}H356V${top(4) - 6}H346M346 ${top(4)}H356V${top(6) - 6}H346M346 ${top(6)}H356V${top(11) - 6}H346`"
        class="diagram__line"
      />
      <text x="372" y="89" class="diagram__name">Network</text>
      <text x="372" y="110" class="diagram__text">joins the machines by cable</text>
      <text x="372" y="195" class="diagram__name">Screen, 2U</text>
      <text x="372" y="216" class="diagram__text">statistics from Grafana, a Raspberry Pi behind it</text>
      <text x="372" y="339" class="diagram__name">Five small computers, one on each shelf</text>
      <text x="372" y="360" class="diagram__text">Kubernetes (k3s): three steer the cluster,</text>
      <text x="372" y="379" class="diagram__text">two only run programs</text>

      <rect x="372" y="16" width="26" height="14" rx="3" class="diagram__box diagram__box--guest" />
      <text x="406" y="28" class="diagram__text">we have it</text>
      <rect x="500" y="16" width="26" height="14" rx="3" class="diagram__box diagram__box--planned" />
      <text x="534" y="28" class="diagram__text">plan</text>
    </svg>
  </div>
</template>

<style scoped src="./diagram.css"></style>
