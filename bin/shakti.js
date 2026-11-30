#!/usr/bin/env node
import { main } from '../src/cli.js';

const [major, minor] = process.versions.node.split('.').map(Number);
if (major < 18 || (major === 18 && minor < 17)) {
  console.error(`frontend-shakti needs Node.js 18.17 or newer (you have ${process.versions.node}).`);
  process.exit(1);
}

main(process.argv.slice(2)).then((code) => process.exit(code ?? 0));
