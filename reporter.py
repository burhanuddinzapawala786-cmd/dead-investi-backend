"""
reporter.py
-----------
Takes a list of DeadCodeResult objects (produced by analyzer.py) and
formats them for humans: console table, and optional markdown/JSON export.

Zero dependencies — only stdlib (json, collections).
"""
 
import json
from collections import defaultdict

# When wiring into the real project, this becomes:
# from src.models import DeadCodeResult, SymbolType
from models import DeadCodeResult, SymbolType, Definition


# ---------------------------------------------------------------------
# Core reporting functions
# ---------------------------------------------------------------------

def report_console(results: list[DeadCodeResult]) -> None:
    """Print a readable summary of dead code findings to the console."""
    if not results:
        print("\n✅ No dead code found. Project's clean.\n")
        return

    grouped = _group_by_file(results)

    print("\n" + "=" * 60)
    print(f"DEAD CODE INVESTIGATOR — {len(results)} issue(s) found")
    print("=" * 60)

    for file, file_results in grouped.items():
        print(f"\n📄 {file}  ({len(file_results)} issue(s))")
        print("-" * 60)
        for r in file_results:
            symbol_icon = _icon_for_type(r.definition.type)
            print(
                f"  {symbol_icon} line {r.definition.line:<4} "
                f"{r.definition.type.value:<9} '{r.definition.name}' "
                f"— {r.reason}"
            )

    print("\n" + "=" * 60)
    print(f"Total: {len(results)} dead code candidate(s) across "
          f"{len(grouped)} file(s)")
    print("=" * 60 + "\n")


def report_markdown(results: list[DeadCodeResult], out_path: str = "dead_code_report.md") -> str:
    """Write a markdown report and return the path written to."""
    lines = ["# Dead Code Investigator Report\n"]

    if not results:
        lines.append("No dead code found. ✅\n")
    else:
        lines.append(f"Found **{len(results)}** dead code candidate(s).\n")
        grouped = _group_by_file(results)

        for file, file_results in grouped.items():
            lines.append(f"\n## {file}\n")
            lines.append("| Line | Type | Name | Reason |")
            lines.append("|------|------|------|--------|")
            for r in file_results:
                lines.append(
                    f"| {r.definition.line} | {r.definition.type.value} "
                    f"| `{r.definition.name}` | {r.reason} |"
                )

    content = "\n".join(lines)
    with open(out_path, "w", encoding="utf-8") as f:
        f.write(content)

    return out_path


def report_json(results: list[DeadCodeResult], out_path: str = "dead_code_report.json") -> str:
    """Write a JSON report (useful for CI pipelines / other tools) and return the path."""
    data = [
        {
            "name": r.definition.name,
            "type": r.definition.type.value,
            "file": r.definition.file,
            "line": r.definition.line,
            "reason": r.reason,
        }
        for r in results
    ]
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2)

    return out_path


def report(results: list[DeadCodeResult], fmt: str = "console") -> None:
    """
    Single entry point main.py should call.
    fmt: "console" | "markdown" | "json" | "all"
    """
    if fmt in ("console", "all"):
        report_console(results)
    if fmt in ("markdown", "all"):
        path = report_markdown(results)
        print(f"📝 Markdown report written to {path}")
    if fmt in ("json", "all"):
        path = report_json(results)
        print(f"📦 JSON report written to {path}")


# ---------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------

def _group_by_file(results: list[DeadCodeResult]) -> dict[str, list[DeadCodeResult]]:
    grouped = defaultdict(list)
    for r in results:
        grouped[r.definition.file].append(r)
    # sort each file's results by line number for readability
    for file in grouped:
        grouped[file].sort(key=lambda r: r.definition.line)
    return dict(grouped)


def _icon_for_type(symbol_type: SymbolType) -> str:
    return {
        SymbolType.FUNCTION: "🔧",
        SymbolType.CLASS: "🏛️",
        SymbolType.VARIABLE: "📦",
        SymbolType.IMPORT: "📥",
    }.get(symbol_type, "❓")


# ---------------------------------------------------------------------
# Standalone test with sample data
# (This lets Owner D build/test this file before parser.py or
#  analyzer.py are finished — matches the stub-first workflow.)
# ---------------------------------------------------------------------

if __name__ == "__main__":
    sample_results = [
        DeadCodeResult(
            definition=Definition(name="old_helper", type=SymbolType.FUNCTION,
                                   file="src/utils.py", line=42),
            reason="never referenced",
        ),
        DeadCodeResult(
            definition=Definition(name="UnusedConfig", type=SymbolType.CLASS,
                                   file="src/config.py", line=10),
            reason="never referenced",
        ),
        DeadCodeResult(
            definition=Definition(name="DEBUG_FLAG", type=SymbolType.VARIABLE,
                                   file="src/utils.py", line=5),
            reason="assigned but never read",
        ),
        DeadCodeResult(
            definition=Definition(name="requests", type=SymbolType.IMPORT,
                                   file="src/scanner.py", line=1),
            reason="imported but never used",
        ),
    ]

    # Try each format
    report(sample_results, fmt="console")
    report(sample_results, fmt="all")