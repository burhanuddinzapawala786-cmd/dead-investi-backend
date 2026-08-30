import fs from 'node:fs';
import path from 'node:path';

const IGNORED_DIRECTORIES = new Set([
  'node_modules',
  '.git',
  'dist',
  'build',
  'coverage',
]);

const ALLOWED_EXTENSIONS = new Set(['.js', '.jsx', '.ts', '.tsx']);

/**
 * Recursively walks a root directory using Node's built-in fs and path modules,
 * returning absolute file paths ending in .js, .jsx, .ts, or .tsx while ignoring
 * node_modules, .git, dist, build, and coverage.
 *
 * @param {string} rootPath - The root directory path to scan
 * @returns {string[]} Array of absolute file paths
 */
export function scanDirectory(rootPath) {
  const absoluteRoot = path.resolve(rootPath);
  const filePaths = [];

  /**
   * Recursive directory traversal helper.
   * @param {string} currentPath
   */
  function walk(currentPath) {
    let entries;
    try {
      entries = fs.readdirSync(currentPath, { withFileTypes: true });
    } catch {
      return;
    }

    for (const entry of entries) {
      const fullPath = path.join(currentPath, entry.name);

      if (entry.isDirectory()) {
        if (!IGNORED_DIRECTORIES.has(entry.name)) {
          walk(fullPath);
        }
      } else if (entry.isFile()) {
        const ext = path.extname(entry.name).toLowerCase();
        if (ALLOWED_EXTENSIONS.has(ext)) {
          filePaths.push(path.resolve(fullPath));
        }
      }
    }
  }

  if (fs.existsSync(absoluteRoot)) {
    const stat = fs.statSync(absoluteRoot);
    if (stat.isDirectory()) {
      walk(absoluteRoot);
    } else if (stat.isFile()) {
      const ext = path.extname(absoluteRoot).toLowerCase();
      if (ALLOWED_EXTENSIONS.has(ext)) {
        filePaths.push(absoluteRoot);
      }
    }
  }

  return filePaths;
}
