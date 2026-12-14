"use strict";

const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const { parseEnv, compareEnv } = require("../src/checker.js");

// ---- parseEnv -------------------------------------------------------------

test("parseEnv: basic KEY=value lines", () => {
  const env = parseEnv("A=1\nB=hello\n");
  assert.deepStrictEqual(env, { A: "1", B: "hello" });
});

test("parseEnv: quoted values keep inner content, quotes removed", () => {
  const env = parseEnv('A="double"\nB=\x27single\x27\nC="with space"\n');
  assert.deepStrictEqual(env, {
    A: "double",
    B: "single",
    C: "with space",
  });
});

test("parseEnv: comments and blank lines are ignored", () => {
  const env = parseEnv("# a comment\n\nA=1\n  # indented comment\nB=2\n");
  assert.deepStrictEqual(env, { A: "1", B: "2" });
});

test("parseEnv: export prefix and leading whitespace tolerated", () => {
  const env = parseEnv("  export A=1\n\tB=2\n");
  assert.deepStrictEqual(env, { A: "1", B: "2" });
});

test("parseEnv: empty value is kept as empty string", () => {
  const env = parseEnv("A=\nB=1\n");
  assert.deepStrictEqual(env, { A: "", B: "1" });
});

test("parseEnv: inline comment after unquoted value is stripped", () => {
  const env = parseEnv("A=1 # trailing note\nB='x' # keep\n");
  assert.deepStrictEqual(env, { A: "1", B: "x" });
});

test("parseEnv: values containing # are kept when quoted", () => {
  const env = parseEnv('A="p#ss"\n');
  assert.deepStrictEqual(env, { A: "p#ss" });
});

test("parseEnv: duplicate keys - last wins", () => {
  const env = parseEnv("A=1\nA=2\n");
  assert.deepStrictEqual(env, { A: "2" });
});

test("parseEnv: invalid lines are ignored, not thrown", () => {
  const env = parseEnv("NOT_VALID\n=A=1\nOK=1\n");
  assert.deepStrictEqual(env, { OK: "1" });
});

test("parseEnv: empty input gives empty object", () => {
  assert.deepStrictEqual(parseEnv(""), {});
});

// ---- compareEnv -----------------------------------------------------------

test("compareEnv: in-sync files report no issues", () => {
  const result = compareEnv({ A: "1", B: "2" }, { A: "", B: "" });
  assert.deepStrictEqual(result, { missing: [], extra: [], inSync: true });
});

test("compareEnv: keys only in example are missing", () => {
  const result = compareEnv({ A: "1" }, { A: "", B: "", C: "" });
  assert.deepStrictEqual(result.missing, ["B", "C"]);
  assert.deepStrictEqual(result.extra, []);
  assert.strictEqual(result.inSync, false);
});

test("compareEnv: keys only in .env are extra", () => {
  const result = compareEnv({ A: "1", Z: "9" }, { A: "" });
  assert.deepStrictEqual(result.extra, ["Z"]);
  assert.deepStrictEqual(result.missing, []);
  assert.strictEqual(result.inSync, false);
});

test("compareEnv: values are ignored, only keys compared", () => {
  const result = compareEnv({ A: "secret-value" }, { A: "placeholder" });
  assert.strictEqual(result.inSync, true);
});

test("compareEnv: both empty gives inSync true", () => {
  const result = compareEnv({}, {});
  assert.strictEqual(result.inSync, true);
});

test("compareEnv: mixed missing and extra reported separately", () => {
  const result = compareEnv(
    { A: "1", OLD: "1" },
    { A: "", NEW: "" }
  );
  assert.deepStrictEqual(result.missing, ["NEW"]);
  assert.deepStrictEqual(result.extra, ["OLD"]);
});

// ---- compareFiles (filesystem integration) --------------------------------

test("compareFiles: reads .env and .env.example from a directory", () => {
  const { compareFiles } = require("../src/checker.js");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "envchk-"));
  fs.writeFileSync(path.join(dir, ".env"), "A=1\nB=2\n");
  fs.writeFileSync(path.join(dir, ".env.example"), "A=\nB=\nC=\n");
  try {
    const result = compareFiles(dir);
    assert.deepStrictEqual(result.missing, ["C"]);
    assert.deepStrictEqual(result.extra, []);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("compareFiles: throws helpful error when .env missing", () => {
  const { compareFiles } = require("../src/checker.js");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "envchk-"));
  fs.writeFileSync(path.join(dir, ".env.example"), "A=\n");
  try {
    assert.throws(() => compareFiles(dir), /\.env/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("compareFiles: throws helpful error when .env.example missing", () => {
  const { compareFiles } = require("../src/checker.js");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "envchk-"));
  fs.writeFileSync(path.join(dir, ".env"), "A=1\n");
  try {
    assert.throws(() => compareFiles(dir), /\.env\.example/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});