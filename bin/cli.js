#!/usr/bin/env node
"use strict";

const path = require("node:path");
const { compareFiles } = require("../src/checker.js");

function printHelp() {
  console.log(`euron-env-checker - compare a project's .env with .env.example

Usage:
  euron-env-checker [directory]        Directory to check (default: current directory)

Exit codes:
  0  .env is in sync with .env.example
  1  missing or extra keys found (or files missing / bad usage)

Examples:
  euron-env-checker
  euron-env-checker ./my-project
`);
}

function main(argv) {
  if (argv.includes("-h") || argv.includes("--help")) {
    printHelp();
    return 0;
  }

  const dir = path.resolve(argv[0] ?? process.cwd());

  let result;
  try {
    result = compareFiles(dir);
  } catch (err) {
    console.error(`env-checker: ${err.message}`);
    return 1;
  }

  if (result.inSync) {
    console.log(`OK: .env is in sync with .env.example (${dir})`);
    return 0;
  }

  if (result.missing.length > 0) {
    console.log(`MISSING in .env (${result.missing.length}):`);
    for (const key of result.missing) console.log(`  - ${key}`);
  }
  if (result.extra.length > 0) {
    console.log(`EXTRA in .env, not in .env.example (${result.extra.length}):`);
    for (const key of result.extra) console.log(`  + ${key}`);
  }
  return 1;
}

process.exitCode = main(process.argv.slice(2));