#!/usr/bin/env node

import path from 'node:path';
import process from 'node:process';
import { scanDirectory } from './scanner.js';
import { parseFile } from './parser.js';
import { findDeadCode } from './analyzer.js';
import { report } from './reporter.js';

/**
 * Parses raw CLI arguments into options object.
 *
 * @param {string[]} args - Array of CLI argument strings
 * @returns {{ targetDir: string, format: 'console' | 'markdown' | 'json' | 'all', outPath?: string }}
 */
export function parseArguments(args) {
  let targetDir = process.cwd();
  let format = 'console';
  let outPath;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];

    if (arg === '--format') {
      if (i + 1 < args.length && !args[i + 1].startsWith('-')) {
        format = args[++i];
      }
    } else if (arg.startsWith('--format=')) {
      format = arg.split('=')[1];
    } else if (arg === '--out') {
      if (i + 1 < args.length && !args[i + 1].startsWith('-')) {
        outPath = args[++i];
      }
    } else if (arg.startsWith('--out=')) {
      outPath = arg.split('=')[1];
    } else if (!arg.startsWith('-')) {
      targetDir = arg;
    }
  }

  // Validate format
  const validFormats = new Set(['console', 'markdown', 'json', 'all']);
  if (!validFormats.has(format)) {
    console.warn(`Warning: Unknown format '${format}'. Falling back to 'console'.`);
    format = 'console';
  }

  return { targetDir, format, outPath };
}

/**
 * Main execution function for dead-code-investigator CLI.
 *
 * @returns {void}
 */
export function main() {
  const cliArgs = process.argv.slice(2);
  const { targetDir, format, outPath } = parseArguments(cliArgs);

  const absoluteRoot = path.resolve(targetDir);
  console.log(`🔎 Investigating dead code in: ${absoluteRoot}`);

  // Step 1: Scan directory
  const files = scanDirectory(absoluteRoot);
  console.log(`📁 Found ${files.length} file(s) to analyze.\n`);

  if (files.length === 0) {
    console.log('No JavaScript or TypeScript files found.');
    return;
  }

  // Step 2: Parse files for definitions and usages
  const allDefinitions = [];
  const allUsages = [];

  for (const file of files) {
    const { definitions, usages } = parseFile(file);
    allDefinitions.push(...definitions);
    allUsages.push(...usages);
  }

  // Step 3: Analyze definitions vs usages
  const deadCodeResults = findDeadCode(allDefinitions, allUsages);

  // Step 4: Report results
  report(deadCodeResults, format, outPath);
}

// Execute if run as main script
if (process.argv[1]) {
  main();
}
