<p align="center">
  <img src="docs/assets/banner.svg" alt="env-checker: compares a project's .env with .env.example and lists missing or extra settings" width="100%">
</p>

<p align="center">
  <img alt="Open source" src="https://img.shields.io/badge/open_source-%E2%9D%A4-6d28d9?style=flat">
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-7c3aed?style=flat"></a>
  <img alt="Node.js" src="https://img.shields.io/badge/Node.js-18+-339933?style=flat&logo=nodedotjs&logoColor=white">
  <img alt="Zero dependencies" src="https://img.shields.io/badge/dependencies-zero-2ea44f?style=flat">
  <img alt="Tests" src="https://img.shields.io/badge/tests-19_passing-34d399?style=flat">
  <br>
  <a href="https://github.com/euron-sde-team/env-checker/stargazers"><img alt="Star this repo" src="https://img.shields.io/github/stars/euron-sde-team/env-checker?style=social&label=Star%20this%20repo"></a>
  <a href="https://github.com/euron-sde-team/env-checker/issues"><img alt="Open issues" src="https://img.shields.io/github/issues/euron-sde-team/env-checker?style=flat&color=8b5cf6"></a>
  <a href="https://github.com/euron-sde-team/env-checker/pulls"><img alt="PRs welcome" src="https://img.shields.io/badge/PRs-welcome-34d399?style=flat"></a>
  <a href="https://euron.one/code-agent"><img alt="Built with Euron Code" src="https://img.shields.io/badge/built_with-Euron_Code-6d28d9?style=flat"></a>
</p>

<p align="center">
  <b><a href="#-quickstart">Quickstart</a></b> ·
  <b><a href="#-what-it-checks">What it checks</a></b> ·
  <b><a href="#%EF%B8%8F-screenshots">Screenshots</a></b> ·
  <b><a href="#-exit-codes">Exit codes</a></b> ·
  <b><a href="#-tests">Tests</a></b>
</p>

**env-checker** is a zero-dependency developer tool that compares a project's
`.env` with its `.env.example` and lists the settings that are **missing** from `.env`
or **extra** in it. Values are never read or printed — only key names are compared —
so no secret ever reaches the output.

## ⚡ Quickstart

```bash
git clone https://github.com/euron-sde-team/env-checker.git
cd env-checker
npm link                    # puts `env-checker` on your PATH
env-checker           # check the current directory
env-checker ./my-app  # check a specific project
```

No `npm install` needed: the tool has zero dependencies and runs on Node.js 18+.

## 🔍 What it checks

| Category | Meaning | Why it matters |
|----------|---------|----------------|
| **Missing** | In `.env.example`, not in `.env` | A new developer's setup will fail on these |
| **Extra** | In `.env`, not in `.env.example` | Undocumented settings nobody knows about |

The parser handles real-world `.env` files: quoted values (single and double),
`export` prefixes, comments (full-line and inline), blank lines, empty values and
duplicate keys (last wins). Invalid lines are ignored, never thrown.

## 🖼️ Screenshots

<table>
  <tr>
    <td width="100%"><img src="docs/assets/screenshots/01-cli-demo.png" alt="CLI demo"><br><sub><b>CLI demo.</b> Real output from a sample project: three keys missing from <code>.env</code>, one extra key not in <code>.env.example</code>, exit code 1.</sub></td>
  </tr>
</table>

## 🚦 Exit codes

| Code | Meaning |
|------|---------|
| `0` | `.env` is in sync with `.env.example` |
| `1` | Missing or extra keys found, files missing, or bad usage |

This makes it easy to wire into CI or a pre-commit hook.

## 🧪 Tests

```bash
npm test    # 19 tests, node:test, no dependencies
```

Covering the parser (quotes, comments, `export`, duplicates, invalid lines, empty
input), the comparison (missing, extra, in-sync, boundary cases) and the
filesystem layer (missing files raise helpful errors).

## 🏗️ Architecture

Zero dependencies by design: the CLI reads both files with Node's `fs`, parses
each into a key map with a tolerant line parser (quotes, comments, `export`,
duplicates, last-wins), and diffs the two key sets — values are never read, so
no secret can reach the output. Parser, comparison and filesystem layer are
separate modules, which keeps every test offline and deterministic.

Full architecture document → [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)

### Design decisions

- **Zero dependencies** — Node's built-in `fs` module, no external parser library. The CLI parses `.env` files itself (quotes, comments, `export`, duplicates, last-wins).
- **Values are never read** — the parser extracts key names only, never values. No secret can reach the output; the report shows key presence, not contents.
- **Separate modules** — parser, comparison and filesystem layer are separate modules, which keeps every test offline and deterministic. No mocking library needed.
- **Exit codes for CI** — exit 0 if keys match, exit 1 if they differ. Drop it into a CI pipeline to catch `.env.example` drift before deploy.

<h3 align="center">Built with Euron Code</h3>

<p align="center">This repository was built with <b><a href="https://euron.one/code-agent">Euron Code</a></b>, the terminal coding agent for Euron students — from the people who build these platforms. If you like how this repository is built, come and see what we build with it.</p>

<p align="center">
  <a href="https://euron.one"><img src="https://img.shields.io/badge/Euron-learn_with_industry_experts-6d28d9?style=flat" alt="Euron"></a>
  <a href="https://www.instagram.com/euron_official"><img src="https://img.shields.io/badge/Instagram-E4405F?style=flat-square&logo=instagram&logoColor=white" alt="Instagram"></a>
  <a href="https://www.linkedin.com/company/euronone/posts/"><img src="https://img.shields.io/badge/LinkedIn-0A66C2?style=flat-square&logo=linkedin&logoColor=white" alt="LinkedIn"></a>
  <a href="https://x.com/euron712"><img src="https://img.shields.io/badge/X-000000?style=flat-square&logo=x&logoColor=white" alt="X"></a>
  <a href="https://www.youtube.com/@Euron-official"><img src="https://img.shields.io/badge/YouTube-FF0000?style=flat-square&logo=youtube&logoColor=white" alt="YouTube"></a>
</p>

---

## 📚 Table of contents

- [Why env-checker](#-why-env-checker)
- [Quickstart](#-quickstart)
- [What it checks](#-what-it-checks)
- [Screenshots](#️-screenshots)
- [Exit codes](#-exit-codes)
- [Tests](#-tests)
- [Architecture](docs/ARCHITECTURE.md)
- [Contributing](#-contributing)
- [License](#-license)

## 🤝 Contributing

Issues and pull requests are welcome. Please run `npm test` before opening a PR —
the suite must stay green.

## 📄 License

[MIT](LICENSE) © ENGAGESPHERE TECHNOLOGY PRIVATE LIMITED