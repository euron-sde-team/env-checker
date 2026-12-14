"use strict";

const fs = require("node:fs");
const path = require("node:path");

/**
 * Parse the contents of a .env-style file into a plain object.
 *
 * Rules:
 * - Blank lines and lines starting with # (after trimming) are ignored.
 * - An optional `export ` prefix and leading whitespace are tolerated.
 * - A line must match KEY=VALUE, where KEY is [A-Za-z_][A-Za-z0-9_]*.
 * - Values may be single- or double-quoted (quotes stripped, inner # kept).
 *   Unquoted values have a trailing inline comment (" #" or "\t#") stripped.
 * - Empty values are kept as "".
 * - Duplicate keys: last occurrence wins.
 * - Lines that do not match are silently ignored.
 *
 * @param {string} content - file content
 * @returns {Record<string, string>}
 */
function parseEnv(content) {
  const result = {};
  if (typeof content !== "string") return result;

  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (line === "" || line.startsWith("#")) continue;

    const withoutExport = line.replace(/^export\s+/, "");
    const match = /^([A-Za-z_][A-Za-z0-9_]*)\s*=([\s\S]*)$/.exec(withoutExport);
    if (!match) continue;

    const key = match[1];
    let value = match[2].trim();

    const quote = value[0];
    if (quote === '"' || quote === "'") {
      // Quoted: find the matching closing quote, keep everything inside it.
      const closing = value.indexOf(quote, 1);
      if (closing !== -1) {
        value = value.slice(1, closing);
      } else {
        // Unterminated quote: treat the whole rest as the value, strip quote.
        value = value.slice(1);
      }
    } else {
      // Unquoted: strip trailing inline comment.
      const commentIndex = value.search(/\s#/);
      if (commentIndex !== -1) value = value.slice(0, commentIndex).trimEnd();
    }

    result[key] = value;
  }

  return result;
}

/**
 * Compare parsed .env and .env.example objects by key.
 * Values are ignored; only key presence matters.
 *
 * @param {Record<string, string>} env - parsed .env
 * @param {Record<string, string>} example - parsed .env.example
 * @returns {{ missing: string[], extra: string[], inSync: boolean }}
 *   missing: keys present in example but not in .env
 *   extra:   keys present in .env but not in example
 *   inSync:  true when both lists are empty
 */
function compareEnv(env, example) {
  const envKeys = Object.keys(env);
  const exampleKeys = Object.keys(example);

  const envSet = new Set(envKeys);
  const exampleSet = new Set(exampleKeys);

  const missing = exampleKeys.filter((k) => !envSet.has(k));
  const extra = envKeys.filter((k) => !exampleSet.has(k));

  return { missing, extra, inSync: missing.length === 0 && extra.length === 0 };
}

/**
 * Read and compare .env / .env.example inside a directory.
 *
 * @param {string} dir - project directory
 * @returns {{ missing: string[], extra: string[], inSync: boolean }}
 * @throws {Error} when either file is absent
 */
function compareFiles(dir) {
  const envPath = path.join(dir, ".env");
  const examplePath = path.join(dir, ".env.example");

  if (!fs.existsSync(envPath)) {
    throw new Error(`Missing file: ${envPath} (no .env found in ${dir})`);
  }
  if (!fs.existsSync(examplePath)) {
    throw new Error(
      `Missing file: ${examplePath} (no .env.example found in ${dir})`
    );
  }

  return compareEnv(
    parseEnv(fs.readFileSync(envPath, "utf8")),
    parseEnv(fs.readFileSync(examplePath, "utf8"))
  );
}

module.exports = { parseEnv, compareEnv, compareFiles };