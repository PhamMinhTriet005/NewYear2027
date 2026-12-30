import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = path.resolve(process.cwd());
const BANNED_ICON_PACKAGES = [
  'lucide',
  'heroicons',
  'fontawesome',
  '@fortawesome',
  'react-icons',
  '@tabler/icons',
  'material-icons',
  'phosphor',
];

const EMOJI_PATTERN = /\p{Extended_Pictographic}/u;

function collectSourceFiles(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    const info = statSync(full);
    if (info.isDirectory()) {
      collectSourceFiles(full, out);
    } else if (/\.(ts|css|html)$/.test(entry)) {
      out.push(full);
    }
  }
  return out;
}

describe('zero-ai-slop & zero-emoji craft guard', () => {
  it('contains zero Unicode emojis in index.html and src/', () => {
    const files = [path.join(ROOT, 'index.html'), ...collectSourceFiles(path.join(ROOT, 'src'))];
    const violations: string[] = [];

    for (const file of files) {
      const content = readFileSync(file, 'utf8');
      if (EMOJI_PATTERN.test(content)) {
        violations.push(path.relative(ROOT, file));
      }
    }

    expect(violations).toEqual([]);
  });

  it('contains zero generic UI icon libraries in package.json', () => {
    const pkg = JSON.parse(readFileSync(path.join(ROOT, 'package.json'), 'utf8')) as {
      dependencies?: Record<string, string>;
      devDependencies?: Record<string, string>;
    };
    const allDeps = [
      ...Object.keys(pkg.dependencies ?? {}),
      ...Object.keys(pkg.devDependencies ?? {}),
    ];

    const matched = allDeps.filter((dep) =>
      BANNED_ICON_PACKAGES.some((banned) => dep.toLowerCase().includes(banned)),
    );
    expect(matched).toEqual([]);
  });
});
