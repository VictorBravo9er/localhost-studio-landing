#!/usr/bin/env python3
"""Doc Coverage Linter.

Mechanically verifies that designated core architectural directories have a valid code.md
documenting their source code files and data flow contracts.

Usage:
  python scripts/verify_doc_coverage.py [scope]
  python scripts/verify_doc_coverage.py all
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

# Default Core Architectural Directories Map
# Can be overridden by creating `doc_config.json` in the repository root.
DEFAULT_CORE_DIRS_MAP: dict[str, list[str]] = {
    # e.g.:
    # "backend": ["backend/src/server", "backend/src/service"],
    # "frontend": ["frontend/src/features", "frontend/src/services"],
}

DEFAULT_SOURCE_EXTENSIONS = {
    ".ts",
    ".tsx",
    ".js",
    ".jsx",
    ".py",
    ".sql",
    ".sh",
    ".go",
    ".rs",
    ".java",
    ".c",
    ".cpp",
    ".h",
}

DEFAULT_IGNORED_FILES = {
    "vite-env.d.ts",
    "__init__.py",
}


def find_repo_root() -> Path:
    """Resolve repository root by looking for common root indicators."""
    current = Path(__file__).resolve().parent
    while current != current.parent:
        if (
            (current / ".git").exists()
            or (current / "AGENTS.md").exists()
            or (current / "package.json").exists()
            or (current / "pyproject.toml").exists()
            or (current / "Makefile").exists()
        ):
            return current
        current = current.parent
    return Path.cwd()


def load_config(root: Path) -> tuple[dict[str, list[str]], set[str], set[str]]:
    """Load configuration from doc_config.json if present, else fallback to defaults."""
    cfg_file = root / "doc_config.json"
    core_dirs_map = dict(DEFAULT_CORE_DIRS_MAP)
    source_exts = set(DEFAULT_SOURCE_EXTENSIONS)
    ignored_files = set(DEFAULT_IGNORED_FILES)

    if cfg_file.exists():
        try:
            with open(cfg_file, "r", encoding="utf-8") as f:
                data = json.load(f)
            if "core_dirs_map" in data:
                core_dirs_map = data["core_dirs_map"]
            if "source_extensions" in data:
                source_exts = set(data["source_extensions"])
            if "ignored_files" in data:
                ignored_files = set(data["ignored_files"])
        except Exception as e:
            print(f"⚠️ Warning: Failed to parse doc_config.json: {e}", file=sys.stderr)

    # Auto-discovery fallback: if map is empty, scan for directories with existing code.md
    if not core_dirs_map:
        discovered: list[str] = []
        for p in root.rglob("code.md"):
            rel_dir = p.parent.relative_to(root).as_posix()
            if not rel_dir.startswith((".", "node_modules", "dist", "build", ".venv")):
                discovered.append(rel_dir)
        if discovered:
            core_dirs_map = {"default": sorted(discovered)}

    return core_dirs_map, source_exts, ignored_files


def run_audit(root: Path, scope: str = "all") -> int:
    """Audit core architectural directories for code.md coverage."""
    core_dirs_map, source_extensions, ignored_files = load_config(root)

    if scope in core_dirs_map:
        target_dirs = core_dirs_map[scope]
    else:
        target_dirs = [d for group in core_dirs_map.values() for d in group]

    # Deduplicate while preserving order
    unique_target_dirs: list[str] = []
    for d in target_dirs:
        if d not in unique_target_dirs:
            unique_target_dirs.append(d)

    errors: list[str] = []
    scanned_dirs = 0
    scanned_files = 0

    for rel_path_str in unique_target_dirs:
        dirpath = root / rel_path_str
        if not dirpath.exists() or not dirpath.is_dir():
            continue

        # Get direct source files in this directory
        code_files = [
            f.name
            for f in dirpath.iterdir()
            if f.is_file()
            and f.suffix.lower() in source_extensions
            and f.name not in ignored_files
            and not f.name.startswith(".")
        ]

        scanned_dirs += 1
        scanned_files += len(code_files)

        code_md_path = dirpath / "code.md"
        if not code_md_path.exists():
            errors.append(
                f"❌ Missing `code.md` in core directory: `{rel_path_str}`"
            )
            continue

        try:
            content = code_md_path.read_text(encoding="utf-8")
        except Exception as e:
            errors.append(f"❌ Failed to read `{rel_path_str}/code.md`: {e}")
            continue

        # Verify that direct source code files are referenced in code.md
        for code_file in code_files:
            if code_file not in content:
                errors.append(
                    f"❌ Unreferenced source file `{code_file}` in `{rel_path_str}/code.md`"
                )

    print("=" * 70)
    print(f"Core Documentation Coverage Linter (Scope: {scope})")
    print(f"Audited: {scanned_dirs} core directories, {scanned_files} source files")
    print("=" * 70)

    if errors:
        print(f"\nFound {len(errors)} documentation violation(s):\n")
        for err in errors:
            print(f"  {err}")
        print("\nFix missing references or code.md in core directories.\n")
        return 1

    print("\n✅ All core architectural directories and source files are covered by code.md.")
    return 0


if __name__ == "__main__":
    repo_root = find_repo_root()
    audit_scope = sys.argv[1].lower() if len(sys.argv) > 1 else "all"
    sys.exit(run_audit(repo_root, audit_scope))
