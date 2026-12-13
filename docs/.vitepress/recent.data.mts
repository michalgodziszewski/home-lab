import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';

import { defineLoader } from 'vitepress';

export interface TitlePart {
  text: string;
  code: boolean;
}

export interface RecentPage {
  link: string;
  title: TitlePart[];
  area: string;
  added: boolean;
}

export interface RecentDay {
  date: string;
  label: string;
  pages: RecentPage[];
}

declare const data: RecentDay[];
export { data };

const docs = join(dirname(fileURLToPath(import.meta.url)), '..');
const limit = 30;
const skipped = /^recent\.md$|(^|\/)README\.md$|(^|\/)node_modules\//;

function heading(file: string): string | null {
  if (!existsSync(file)) {
    return null;
  }
  const line = readFileSync(file, 'utf8')
    .split('\n')
    .find((text) => text.startsWith('# '));
  return line ? line.slice(2).trim() : null;
}

function titleParts(text: string): TitlePart[] {
  return text
    .split(/(`[^`]+`)/)
    .filter((part) => part.length > 0)
    .map((part) =>
      part.startsWith('`') ? { text: part.slice(1, -1), code: true } : { text: part, code: false },
    );
}

function area(path: string): string {
  const names: string[] = [];
  let folder = posix.dirname(path);
  while (folder !== '.') {
    const title = heading(join(docs, folder, 'README.md'));
    names.unshift(title ? title.replace(/`/g, '') : posix.basename(folder));
    folder = posix.dirname(folder);
  }
  return names.join(' › ');
}

function dayLabel(date: string): string {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export default defineLoader({
  watch: ['../**/*.md'],
  load(): RecentDay[] {
    const log = execFileSync(
      'git',
      ['log', '--format=%x1e%cs', '--name-status', '--diff-filter=AM', '--relative', '--', '.'],
      { cwd: docs, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
    );
    const latest = new Map<string, string>();
    const created = new Map<string, string>();
    for (const commit of log.split('\x1e').slice(1)) {
      const [date, ...lines] = commit.trim().split('\n');
      for (const line of lines) {
        const [status, path] = line.split('\t');
        if (!path || !path.endsWith('.md') || skipped.test(path)) {
          continue;
        }
        if (!latest.has(path)) {
          latest.set(path, date);
        }
        if (status === 'A') {
          created.set(path, date);
        }
      }
    }
    const days: RecentDay[] = [];
    let count = 0;
    for (const [path, date] of latest) {
      if (count === limit) {
        break;
      }
      const title = heading(join(docs, path));
      if (title === null) {
        continue;
      }
      let day = days[days.length - 1];
      if (!day || day.date !== date) {
        day = { date, label: dayLabel(date), pages: [] };
        days.push(day);
      }
      day.pages.push({
        link: `/${path.replace(/\.md$/, '')}`,
        title: titleParts(title),
        area: area(path),
        added: created.get(path) === date,
      });
      count += 1;
    }
    return days;
  },
});
