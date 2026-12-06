import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';

import { defineConfig, type DefaultTheme } from 'vitepress';

const docs = join(dirname(fileURLToPath(import.meta.url)), '..');
const readme = /(^|\/)README\.md(#.*)?$/;
const indexLink = /\[([^\]]+)\]\((?!\.\.|\/|[a-z]+:)([^)#\s]+\.md)\)/gi;

function sidebar(folder: string, depth: number): DefaultTheme.SidebarItem[] {
  const index = join(docs, folder, 'README.md');
  if (!existsSync(index)) {
    return [];
  }
  const seen = new Set<string>();
  const items: DefaultTheme.SidebarItem[] = [];
  for (const [, text, target] of readFileSync(index, 'utf8').matchAll(indexLink)) {
    const path = posix.join(folder, target);
    if (seen.has(path) || !existsSync(join(docs, path))) {
      continue;
    }
    seen.add(path);
    if (readme.test(target)) {
      const child = posix.dirname(path);
      items.push({ text, link: `/${child}/`, collapsed: depth > 0, items: sidebar(child, depth + 1) });
    } else {
      items.push({ text, link: `/${path.replace(/\.md$/, '')}` });
    }
  }
  return items;
}

export default defineConfig({
  title: 'Home lab',
  description: 'The home lab: hosts, network, runbooks and what the work teaches',
  rewrites: (id) => id.replace(readme, '$1index.md'),
  markdown: {
    config: (md) => {
      const inlineCode = md.renderer.rules.code_inline!;
      md.renderer.rules.code_inline = (tokens, index, options, env, self) =>
        inlineCode(tokens, index, options, env, self).replace(/^<code/, '<code v-pre');
      md.core.ruler.push('readme-links', (state) => {
        for (const block of state.tokens) {
          for (const token of block.children ?? []) {
            const href = token.type === 'link_open' ? token.attrGet('href') : null;
            if (href && !/^[a-z]+:/i.test(href) && readme.test(href)) {
              token.attrSet('href', href.replace(readme, '$1index.md$2'));
            }
          }
        }
      });
    },
  },
  vite: { server: { port: 5174, strictPort: true } },
  themeConfig: {
    search: { provider: 'local' },
    outline: [2, 3],
    sidebar: [{ text: 'Home lab', link: '/' }, ...sidebar('.', 0)],
  },
});
