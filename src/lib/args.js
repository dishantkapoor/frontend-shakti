// Tiny argv parser: --flag, --key value, --key=value, -h, positionals.
export function parseArgs(argv, { boolean = [], alias = {} } = {}) {
  const flags = {};
  const positionals = [];
  for (let i = 0; i < argv.length; i++) {
    let arg = argv[i];
    if (arg === '--') { positionals.push(...argv.slice(i + 1)); break; }
    if (/^-[a-zA-Z]$/.test(arg)) arg = `--${alias[arg.slice(1)] ?? arg.slice(1)}`;
    if (!arg.startsWith('--')) { positionals.push(arg); continue; }

    let [key, value] = arg.slice(2).split(/=(.*)/s, 2);
    key = alias[key] ?? key;
    if (key.startsWith('no-')) { flags[key.slice(3)] = false; continue; }
    if (value === undefined) {
      if (boolean.includes(key) || i + 1 >= argv.length || argv[i + 1].startsWith('-')) value = true;
      else value = argv[++i];
    }
    flags[key] = value;
  }
  return { flags, positionals };
}

export const list = (v) => (v === undefined || v === true ? [] : String(v).split(',').map((s) => s.trim()).filter(Boolean));
