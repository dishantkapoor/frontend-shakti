import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

// Framework packs are opt-in; when the current folder is a project that uses
// one of these frameworks, install adds the matching pack automatically.
const RULES = [
  { pack: 'vue', deps: ['vue', 'nuxt', '@nuxt/kit', 'vitepress'], label: 'Vue / Nuxt' },
  { pack: 'svelte', deps: ['svelte', '@sveltejs/kit'], label: 'Svelte' },
  { pack: 'angular', deps: ['@angular/core'], label: 'Angular' },
  { pack: '3d', deps: ['three', '@react-three/fiber'], label: 'Three.js' },
  { pack: 'mobile', deps: ['expo', 'react-native'], label: 'React Native / Expo' },
  { pack: 'desktop', deps: ['electron', '@tauri-apps/api', '@tauri-apps/cli'], label: 'Electron / Tauri' },
];

/** Returns [{ pack, label, dep }] for the frameworks found in ./package.json. */
export function detectPacks(cwd = process.cwd()) {
  const file = join(cwd, 'package.json');
  if (!existsSync(file)) return [];
  let pkg;
  try {
    pkg = JSON.parse(readFileSync(file, 'utf8'));
  } catch {
    return [];
  }
  const deps = { ...pkg.dependencies, ...pkg.devDependencies, ...pkg.peerDependencies };
  const found = [];
  for (const rule of RULES) {
    const dep = rule.deps.find((d) => d in deps);
    if (dep) found.push({ pack: rule.pack, label: rule.label, dep });
  }
  return found;
}
