# Dependency Rationale & Justification

## Zero Dependency Architecture

This project strictly adheres to a **zero external dependency** policy. It relies entirely on standard Node.js built-in modules (`node:fs`, `node:path`, `node:process`, `node:url`, `node:test`, `node:assert`).

### Why Zero External Dependencies?

1. **Security & Auditing**: Eliminates supply chain risks, transitive dependency vulnerabilities, and package bloat.
2. **Instant Execution & Portability**: Runs out-of-the-box on any system running Node.js 18+ without requiring `npm install` downloads.
3. **Lightweight Execution**: Near-zero startup overhead and zero disk footprint in `node_modules`.

### Standard Library Usage Breakdown

| Module | Node Built-in Used | Purpose |
| --- | --- | --- |
| `src/scanner.js` | `node:fs`, `node:path` | Recursively walks directories and filters `.js`, `.jsx`, `.ts`, `.tsx` files |
| `src/parser.js` | `node:fs` | File reading and regex token matching for definitions/usages |
| `src/analyzer.js` | Native JS data structures | Cross-references definitions vs usages (pure function) |
| `src/reporter.js` | `node:fs`, `node:path`, `node:url` | Formats results into Console, Markdown, and JSON reports |
| `src/index.js` | `node:process`, `node:path` | CLI argument parsing and module orchestration |
| `tests/parser.test.js` | `node:test`, `node:assert` | Native test runner and assertion suite |
