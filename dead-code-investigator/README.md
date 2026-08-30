# dead-code-investigator 🔍

A zero-dependency Node.js CLI tool that scans JavaScript and TypeScript projects to report unused (dead) code—functions, classes, variables, and imports that are defined but never referenced anywhere else in the codebase.

## Features

- ⚡ **Zero External Dependencies**: Built entirely with Node.js standard modules (`node:fs`, `node:path`, `node:process`, `node:test`).
- 📁 **Recursive Project Scanner**: Automatically walks project directories while ignoring `node_modules`, `.git`, `dist`, `build`, and `coverage`.
- 📊 **Multiple Output Formats**: Supports `console`, `markdown`, `json`, and `all` output formats.
- 🧪 **Native Test Suite**: Tested using Node.js built-in test runner (`node:test`).

## Installation

You can run the tool directly using `npx`:

```bash
npx dead-code-investigator ./src
```

Or run locally:

```bash
node src/index.js ./src
```

## Usage

### Basic CLI Usage

Scan the current working directory:

```bash
npx dead-code-investigator
```

Scan a specific project path:

```bash
npx dead-code-investigator ./src
```

### Output Formats

Generate output in different formats using the `--format` flag:

```bash
# Console output (default)
npx dead-code-investigator ./src --format console

# Markdown report
npx dead-code-investigator ./src --format markdown --out report.md

# JSON report
npx dead-code-investigator ./src --format json --out report.json

# All formats simultaneously
npx dead-code-investigator ./src --format all
```

### Running Tests

Run the native test suite:

```bash
npm test
```

## Project Structure

```
dead-code-investigator/
├── src/
│   ├── index.js       (entry point / CLI glue — wires everything together)
│   ├── scanner.js      (walks the project directory, returns list of .js/.ts file paths)
│   ├── parser.js       (parses one file, extracts definitions + usages)
│   ├── analyzer.js      (cross-references definitions vs usages, flags dead code)
│   ├── reporter.js      (formats results: console table, markdown, JSON)
│   └── models.js       (shared data shapes used by every module)
├── tests/
│   └── parser.test.js  (native test runner test suite)
├── package.json
├── README.md
└── DEPENDENCIES.md      (dependency rationale)
```

## Known Limitations

Static analysis has fundamental boundaries when analyzing dynamic runtime behaviors:

1. **Dynamic Dispatch & Bracket Access**:
   Functions or methods called dynamically via string computed property access (e.g. `obj['calculateTotal']()`) cannot be guaranteed to link to `calculateTotal` statically.
2. **Dynamic Evaluation (`eval` / `new Function`)**:
   Identifiers referenced inside `eval(...)` or `new Function(...)` strings are evaluated at runtime and will not be detected.
3. **Implicit Global & Reflection Calls**:
   Reflection calls like `Reflect.get(target, 'symbolName')` or `window[varName]` are invisible to static analysis.
4. **Framework Magic & Metaprogramming**:
   Dependency injection containers or decorator-based reflection may instantiate classes without explicit code references.
