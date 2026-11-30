// Reads the YAML frontmatter of a SKILL.md. Only top-level scalar keys are
// needed (name, description, version), so this avoids a YAML dependency.

export function parseFrontmatter(text) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text.replace(/^﻿/, ''));
  if (!match) return null;

  const out = {};
  const lines = match[1].split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const m = /^([A-Za-z][\w-]*):\s*(.*)$/.exec(lines[i]);
    if (!m) continue;
    const [, key, raw] = m;
    let value = raw.trim();

    const indented = (line) => line !== undefined && /^\s+\S/.test(line);
    if (value === '>' || value === '>-' || value === '|' || value === '|-') {
      const block = [];
      while (indented(lines[i + 1])) block.push(lines[++i].trim());
      value = value.startsWith('>') ? block.join(' ') : block.join('\n');
    } else if (value === '') {
      // Either a multi-line plain scalar (folded with spaces) or a nested map we skip.
      const block = [];
      while (indented(lines[i + 1])) block.push(lines[++i].trim());
      const nested = block.length && /^[\w-]+:(\s|$)/.test(block[0]);
      value = nested ? undefined : block.join(' ');
      if (value === undefined) continue;
    } else if (/^(["']).*\1$/.test(value)) {
      value = value.slice(1, -1);
    }
    out[key] = value;
  }
  return out;
}
