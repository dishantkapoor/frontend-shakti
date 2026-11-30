import { parseArgs } from './lib/args.js';
import { BANNER, c, createLogger } from './lib/log.js';
import { VERSION } from './lib/meta.js';
import { install } from './commands/install.js';
import { update } from './commands/update.js';
import { listSkills } from './commands/list.js';
import { status } from './commands/status.js';
import { remove } from './commands/remove.js';
import { autoupdate } from './commands/autoupdate.js';
import { atlas } from './commands/atlas.js';

const HELP = `${BANNER}

${c.bold('Usage')}
  npx frontend-shakti <command> [options]

${c.bold('Commands')}
  install            Install the shakti master skill and every skill it orchestrates
  update             Pull the latest version of every installed skill from upstream
  list               Show all skills in the registry, grouped by pack
  status             Check installs, freshness and the tools the skills rely on (alias: doctor)
  remove <names…>    Remove skills shakti installed (--all for everything)
  autoupdate on|off  Refresh skills automatically, once a day, when Claude Code starts
  atlas              Rebuild the skill map (ATLAS.md) after installing other skills by hand

${c.bold('Options')}
  -a, --agent <list>   claude (default), codex, cursor, agents, or all — comma separated
  -p, --project        Install into the current project instead of your home folder
      --dir <path>     Install into a custom skills folder
      --pack <list>    core (default), design, engineering, motion, quality, testing,
                       vue, svelte, angular, 3d, mobile, all
      --no-detect      Don't add framework packs detected from ./package.json
      --only <list>    Install only these skills (shakti itself is always included)
      --skip <list>    Leave these skills out
  -f, --force          Replace skills of the same name installed by other tools (backup kept)
      --dry-run        Show what would change without writing anything
      --if-stale <t>   update: only run if the last update is older than t (30m, 24h, 7d)
      --offline        Use the registry bundled in this package
  -q, --quiet          Print nothing except errors
  -v, --version        Print the version

${c.bold('Examples')}
  npx frontend-shakti install
  npx frontend-shakti install --agent claude,cursor --pack all
  npx frontend-shakti install --project            # in a Vue app, adds the vue pack automatically
  npx frontend-shakti install --pack 3d --skip seo
  npx frontend-shakti@latest update
`;

const BOOL = ['project', 'force', 'dry-run', 'offline', 'quiet', 'json', 'all', 'background', 'help', 'version', 'verbose'];
const ALIAS = { a: 'agent', p: 'project', f: 'force', q: 'quiet', h: 'help', v: 'version' };

export async function main(argv) {
  const { flags, positionals } = parseArgs(argv, { boolean: BOOL, alias: ALIAS });
  const [command, ...rest] = positionals;

  if (flags.version) { console.log(VERSION); return 0; }
  if (flags.help || !command || command === 'help') { console.log(HELP); return 0; }

  const log = createLogger({ quiet: !!flags.quiet });
  if (!flags.quiet && !flags.json) log.log(BANNER);

  try {
    switch (command) {
      case 'install':
      case 'add':
        return await install(flags, log);
      case 'update':
      case 'upgrade':
        return await update(flags, log);
      case 'list':
      case 'ls':
        return await listSkills(flags, log);
      case 'status':
      case 'doctor':
        return await status(flags, log);
      case 'remove':
      case 'uninstall':
        return await remove(flags, rest, log);
      case 'autoupdate':
        return await autoupdate(rest, log);
      case 'atlas':
        return await atlas(flags, log);
      default:
        log.error(`Unknown command "${command}". Run "shakti --help".`);
        return 1;
    }
  } catch (err) {
    log.error(err.message);
    if (process.env.SHAKTI_DEBUG) console.error(err);
    return flags.quiet ? 0 : 1;
  }
}
