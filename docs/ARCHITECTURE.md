# Architecture

**env-checker** is a zero-dependency Node.js CLI that compares a project's
`.env` with its `.env.example` and reports the keys that are **missing** from
`.env` or **extra** in it. Only key names are ever compared — values are never
printed — so no secret can reach the output.

## Overview

```mermaid
flowchart LR
    CLI["bin/cli.js<br/>args, report, exit code"] --> CF["compareFiles"]
    CF --> P1["parseEnv(.env)"]
    CF --> P2["parseEnv(.env.example)"]
    P1 --> CMP["compareEnv<br/>(key-set diff)"]
    P2 --> CMP
    CMP --> OUT["{ missing, extra, inSync }"]
    OUT --> CLI
```

## Module map

| File | Responsibility |
|------|----------------|
| `bin/cli.js` | Argument parsing (optional directory, `-h`/`--help`), MISSING/EXTRA report, exit codes (`0` in sync / `1` drift or missing files) |
| `src/checker.js` | The whole engine: `parseEnv` (tolerant line parser), `compareEnv` (pure key-set diff), `compareFiles` (reads both files, throws helpful errors when either is absent) |
| `test/*.test.js` | `node:test` suite — 19 tests, offline |

## The parser

`parseEnv` mirrors how real `.env` files behave, and never throws:

- Blank lines and `#` comments are skipped (full-line only for unquoted values).
- An optional `export ` prefix and leading whitespace are tolerated.
- Keys must match `[A-Za-z_][A-Za-z0-9_]*`; unparseable lines are silently ignored.
- Single- or double-quoted values keep everything inside the quotes (inline
  `#` preserved); unterminated quotes fall back to "rest of line".
- Unquoted values have a trailing inline comment (` #`) stripped.
- Empty values are kept as `""`; duplicate keys — last wins.

## Data contract

The comparison is a pure function of two parsed key maps:

```jsonc
// compareEnv() result
{
  "missing": ["DATABASE_URL"],   // in .env.example, not in .env
  "extra":   ["MY_FLAG"],        // in .env, not in .env.example
  "inSync":  false
}
```

Values are deliberately not part of the contract — the tool structurally
cannot leak one.

## Design decisions

- **Zero dependencies.** Only `node:fs` and `node:path` (Node 18+); `npm link` runs it directly from source.
- **Keys, never values.** Secret-safety is architectural, not a convention.
- **Pure core, thin shell.** `compareEnv` is a pure function; all I/O lives in `compareFiles`/`cli.js`, which keeps every test offline and deterministic.
- **Exit-code contract.** Drift ⇒ exit `1` — ready for CI or a pre-commit hook.
- **Helpful failures.** Missing `.env` or `.env.example` raises a message that names the exact path.

## Testing strategy

```bash
npm test    # node --test test/*.test.js — 19 tests, offline
```

Covering the parser (quotes, comments, `export`, duplicates, invalid lines,
empty input), the comparison (missing, extra, in-sync, boundary cases) and the
filesystem layer (missing files raise helpful errors). The suite must stay
green for every PR.

## License

MIT — see [LICENSE](../LICENSE).