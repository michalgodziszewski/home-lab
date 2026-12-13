---
outline: false
---

<script setup lang="ts">
import { withBase } from 'vitepress';

import { data } from './.vitepress/recent.data.mts';
</script>

# Recently added

The pages added or extended most recently, newest first, taken from the repository's history.

<section v-for="day in data" :key="day.date" class="recent-day">
  <h2 :id="day.date">{{ day.label }}</h2>
  <ul>
    <li v-for="page in day.pages" :key="page.link">
      <a :href="withBase(page.link)"><template v-for="(part, index) in page.title" :key="index"><code v-if="part.code">{{ part.text }}</code><template v-else>{{ part.text }}</template></template></a>
      <Badge :type="page.added ? 'tip' : 'info'" :text="page.added ? 'new' : 'extended'" />
      <span v-if="page.area" class="recent-area">{{ page.area }}</span>
    </li>
  </ul>
</section>

<style scoped>
.recent-area {
  color: var(--vp-c-text-2);
  font-size: 0.875em;
  margin-left: 0.25rem;
}
</style>
