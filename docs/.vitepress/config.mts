import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, utimesSync } from 'node:fs';
import { dirname, join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';

import type { Plugin } from 'vite';
import { defineConfig, type DefaultTheme } from 'vitepress';

const configFile = fileURLToPath(import.meta.url);
const docs = join(dirname(configFile), '..');
const readme = /(^|\/)README\.md(#.*)?$/;
const indexLink = /\[([^\]]+)\]\((?!\.\.|\/|[a-z]+:)([^)#\s]+\.md)\)/gi;

function label(text: string): string {
  return text.replace(/`([^`]+)`/g, '<code>$1</code>');
}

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
      items.push({ text: label(text), link: `/${child}/`, collapsed: depth > 0, items: sidebar(child, depth + 1) });
    } else {
      items.push({ text: label(text), link: `/${path.replace(/\.md$/, '')}` });
    }
  }
  return items;
}

function restartSoon(): () => void {
  let timer: NodeJS.Timeout | undefined;
  return () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      const now = new Date();
      utimesSync(configFile, now, now);
    }, 300);
  };
}

function rebuildSidebarOnIndexChange(): Plugin {
  const restart = restartSoon();
  return {
    name: 'rebuild-sidebar-on-index-change',
    configureServer(server) {
      server.watcher.on('all', (event, file) => {
        const page = file.endsWith('.md') && !file.includes('node_modules');
        if (page && (readme.test(file) || event === 'add' || event === 'unlink')) {
          restart();
        }
      });
    },
  };
}

function reloadRecentOnCommit(): Plugin {
  const restart = restartSoon();
  return {
    name: 'reload-recent-on-commit',
    configureServer(server) {
      const head = execFileSync('git', ['rev-parse', '--path-format=absolute', '--git-path', 'logs/HEAD'], {
        cwd: docs,
        encoding: 'utf8',
      }).trim();
      server.watcher.add(head);
      server.watcher.on('change', (file) => {
        if (file === head) {
          restart();
        }
      });
    },
  };
}

export default defineConfig({
  title: 'Home lab',
  description: 'The home lab: hosts, network, security and runbooks',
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
  vite: {
    plugins: [rebuildSidebarOnIndexChange(), reloadRecentOnCommit()],
    server: { port: 5174, strictPort: true, watch: { ignored: ['**/.vitepress/dist/**', '**/.vitepress/cache/**'] } },
  },
  themeConfig: {
    search: { provider: 'local' },
    outline: [2, 3],
    sidebar: [{ text: 'Home lab', link: '/' }, { text: 'Recently added', link: '/recent' }, ...sidebar('.', 0)],
  },
});
