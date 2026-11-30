import { homedir } from 'node:os';
import { join, resolve } from 'node:path';

// Where each agent looks for skills. Users can always override with --dir.
export const AGENTS = {
  claude: { label: 'Claude Code', global: '.claude/skills', project: '.claude/skills' },
  codex: { label: 'OpenAI Codex', global: '.codex/skills', project: '.agents/skills' },
  cursor: { label: 'Cursor', global: '.cursor/skills', project: '.cursor/skills' },
  agents: { label: 'Universal (.agents/skills)', global: '.agents/skills', project: '.agents/skills' },
};

export function parseAgents(value) {
  if (!value) return ['claude'];
  const list = String(value).split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
  if (list.includes('all')) return Object.keys(AGENTS);
  const bad = list.filter((a) => !AGENTS[a]);
  if (bad.length) throw new Error(`Unknown agent(s): ${bad.join(', ')}. Use: ${Object.keys(AGENTS).join(', ')}, all.`);
  return [...new Set(list)];
}

/**
 * Returns [{ agent, scope, dir }]. With --dir the agent is still used to pick
 * agent-specific upstream paths (e.g. impeccable ships a .claude variant).
 */
export function resolveTargets({ agents = ['claude'], project = false, dir, cwd = process.cwd(), home = homedir() }) {
  if (dir) return agents.slice(0, 1).map((agent) => ({ agent, scope: 'custom', dir: resolve(cwd, dir) }));
  return agents.map((agent) => ({
    agent,
    scope: project ? 'project' : 'global',
    dir: project ? join(cwd, AGENTS[agent].project) : join(home, AGENTS[agent].global),
  }));
}

/** All default locations, used by update/status/remove to find existing installs. */
export function allKnownTargets({ cwd = process.cwd(), home = homedir() } = {}) {
  const seen = new Set();
  const out = [];
  for (const [agent, a] of Object.entries(AGENTS)) {
    for (const [scope, dir] of [['global', join(home, a.global)], ['project', join(cwd, a.project)]]) {
      if (seen.has(dir)) continue;
      seen.add(dir);
      out.push({ agent, scope, dir });
    }
  }
  return out;
}
