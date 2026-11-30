const useColor = process.stdout.isTTY && !process.env.NO_COLOR && process.env.TERM !== 'dumb';

const wrap = (open, close) => (s) => (useColor ? `\x1b[${open}m${s}\x1b[${close}m` : String(s));

export const c = {
  bold: wrap(1, 22),
  dim: wrap(2, 22),
  red: wrap(31, 39),
  green: wrap(32, 39),
  yellow: wrap(33, 39),
  blue: wrap(34, 39),
  magenta: wrap(35, 39),
  cyan: wrap(36, 39),
  gray: wrap(90, 39),
};

export function createLogger({ quiet = false } = {}) {
  const out = (...a) => { if (!quiet) console.log(...a); };
  return {
    quiet,
    log: out,
    info: (m) => out(`${c.cyan('•')} ${m}`),
    ok: (m) => out(`${c.green('✔')} ${m}`),
    warn: (m) => out(`${c.yellow('!')} ${m}`),
    error: (m) => console.error(`${c.red('✖')} ${m}`),
    step: (m) => out(`\n${c.bold(m)}`),
  };
}

export const BANNER = `${c.magenta(c.bold('⚡ frontend-shakti'))} ${c.dim('one install, every frontend superpower')}`;
