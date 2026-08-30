import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createDefinition, createDeadCodeResult } from './models.js';

/**
 * Icons mapped to definition types for console presentation.
 * @type {Record<import('./models.js').DefinitionType, string>}
 */
const TYPE_ICONS = {
  function: '⚡ [function]',
  class: '📦 [class]   ',
  variable: '📌 [variable]',
  import: '📥 [import]  ',
};

/**
 * Formats and logs dead code results to the console grouped by file.
 *
 * @param {import('./models.js').DeadCodeResult[]} results - Dead code detection results
 * @returns {string} Formatted console report string
 */
export function reportConsole(results) {
  if (!results || results.length === 0) {
    const cleanMsg = '\n✨ No dead code found! Codebase is clean.\n';
    console.log(cleanMsg);
    return cleanMsg;
  }

  /** @type {Map<string, import('./models.js').DeadCodeResult[]>} */
  const grouped = new Map();

  for (const item of results) {
    const file = item.definition.file;
    if (!grouped.has(file)) {
      grouped.set(file, []);
    }
    grouped.get(file).push(item);
  }

  let output = '\n🔍 DEAD CODE INVESTIGATION REPORT\n';
  output += '=====================================\n\n';

  for (const [file, items] of grouped.entries()) {
    output += `📄 ${file}\n`;
    for (const item of items) {
      const icon = TYPE_ICONS[item.definition.type] || `[${item.definition.type}]`;
      output += `  ${icon} line ${item.definition.line}: '${item.definition.name}' (${item.reason})\n`;
    }
    output += '\n';
  }

  output += `=====================================\n`;
  output += `🚨 Total Dead Code Found: ${results.length} item(s)\n`;

  console.log(output);
  return output;
}

/**
 * Generates a Markdown formatted report and optionally writes it to a file.
 *
 * @param {import('./models.js').DeadCodeResult[]} results - Dead code detection results
 * @param {string} [outPath] - Optional path to write the markdown report file
 * @returns {string} Markdown content string
 */
export function reportMarkdown(results, outPath) {
  let md = '# Dead Code Investigation Report\n\n';
  md += `**Total Dead Code Found:** ${results.length}\n\n`;

  if (results.length === 0) {
    md += '✨ No dead code detected.\n';
  } else {
    md += '| File | Line | Type | Symbol Name | Reason |\n';
    md += '| --- | --- | --- | --- | --- |\n';
    for (const item of results) {
      const def = item.definition;
      md += `| \`${def.file}\` | ${def.line} | \`${def.type}\` | \`${def.name}\` | ${item.reason} |\n`;
    }
  }

  if (outPath) {
    const resolvedPath = path.resolve(outPath);
    fs.mkdirSync(path.dirname(resolvedPath), { recursive: true });
    fs.writeFileSync(resolvedPath, md, 'utf-8');
    console.log(`📝 Markdown report written to: ${resolvedPath}`);
  }

  return md;
}

/**
 * Generates a JSON formatted report and optionally writes it to a file.
 *
 * @param {import('./models.js').DeadCodeResult[]} results - Dead code detection results
 * @param {string} [outPath] - Optional path to write the JSON report file
 * @returns {string} JSON string
 */
export function reportJson(results, outPath) {
  const jsonStr = JSON.stringify(results, null, 2);

  if (outPath) {
    const resolvedPath = path.resolve(outPath);
    fs.mkdirSync(path.dirname(resolvedPath), { recursive: true });
    fs.writeFileSync(resolvedPath, jsonStr, 'utf-8');
    console.log(`📄 JSON report written to: ${resolvedPath}`);
  }

  return jsonStr;
}

/**
 * Entry point to format dead code results into specified format(s).
 *
 * @param {import('./models.js').DeadCodeResult[]} results - Dead code detection results
 * @param {'console' | 'markdown' | 'json' | 'all'} [format='console'] - Report output format
 * @param {string} [outPath] - Optional file path for file outputs
 * @returns {string} Formatted output text
 */
export function report(results, format = 'console', outPath) {
  switch (format) {
    case 'markdown':
      return reportMarkdown(results, outPath || 'dead-code-report.md');
    case 'json':
      return reportJson(results, outPath || 'dead-code-report.json');
    case 'all': {
      const consoleOut = reportConsole(results);
      reportMarkdown(results, outPath ? `${outPath}.md` : 'dead-code-report.md');
      reportJson(results, outPath ? `${outPath}.json` : 'dead-code-report.json');
      return consoleOut;
    }
    case 'console':
    default:
      return reportConsole(results);
  }
}

// Standalone runner using sample data when executed directly
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  console.log('Running reporter.js standalone demo with sample data...');

  const sampleResults = [
    createDeadCodeResult(
      createDefinition('calculateTotal', 'function', 'src/math.js', 12),
      "Symbol 'calculateTotal' is defined but never referenced"
    ),
    createDeadCodeResult(
      createDefinition('UserSession', 'class', 'src/session.js', 4),
      "Symbol 'UserSession' is defined but never referenced"
    ),
    createDeadCodeResult(
      createDefinition('UNUSED_SECRET', 'variable', 'src/config.js', 8),
      "Symbol 'UNUSED_SECRET' is defined but never referenced"
    ),
    createDeadCodeResult(
      createDefinition('formatDate', 'import', 'src/index.js', 2),
      "Symbol 'formatDate' is defined but never referenced"
    ),
  ];

  report(sampleResults, 'console');
}
