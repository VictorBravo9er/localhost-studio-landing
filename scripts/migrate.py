#!/usr/bin/env python3
"""LocalHost Studio — Database Migration Runner

Uses the official Supabase CLI (`npx -y supabase db push` and `migration list`)
to apply incremental SQL migrations from `supabase/migrations/` against
the configured PostgreSQL database. Migration history is tracked natively by the
Supabase CLI in `supabase_migrations.schema_migrations`.

Usage:
  python scripts/migrate.py                  # Apply pending migrations
  python scripts/migrate.py --status         # List applied/pending migrations
  python scripts/migrate.py -y               # Skip confirmation prompts
  python scripts/migrate.py --no-types       # Skip TypeScript type regeneration
"""

from __future__ import annotations

import argparse
import subprocess
import sys
from pathlib import Path

# Allow importing _env_helper from the same scripts/ directory
sys.path.insert(0, str(Path(__file__).resolve().parent))
import _env_helper  # pyright: ignore[reportMissingModuleSource]


def list_migration_files(migrations_dir: Path) -> list[Path]:
    """Lists all .sql migration files in supabase/migrations/ sorted lexicographically."""
    if not migrations_dir.exists():
        return []
    return sorted(
        [f for f in migrations_dir.iterdir() if f.is_file() and f.suffix == ".sql"],
        key=lambda f: f.name,
    )


def run_migrations(
    status_only: bool = False,
    no_types: bool = False,
    yes: bool = False,
    quiet: bool = False,
    db_url: str | None = None,
) -> int:
    root_dir = Path(__file__).resolve().parent.parent
    migrations_dir = root_dir / "supabase" / "migrations"
    target_db_url = db_url or _env_helper.POSTGRES_URI

    migration_files = list_migration_files(migrations_dir)
    if not migration_files:
        print("📂 No migration files found in supabase/migrations/.")
        return 0

    if not quiet:
        print("=" * 60)
        print("🚀 LocalHost Studio — Database Migration Tool (Supabase CLI)")
        print("=" * 60)

    if status_only:
        print("\n📊 Querying migration status via Supabase CLI...")
        result = subprocess.run(
            ["npx", "-y", "--quiet", "supabase", "migration", "list", f"--remote={target_db_url}"],
            cwd=str(root_dir),
        )
        if result.returncode == 0:
            print("\n📁 Local Migration File Mapping (supabase/migrations/):")
            for f in migration_files:
                ver = f.name.split("_", 1)[0]
                print(f"   • {ver}  →  {f.name}")
            return 0
        print("   ❌ Error listing migrations via Supabase CLI.", file=sys.stderr)
        return result.returncode

    if not quiet:
        print("\n▶️  Pushing unapplied SQL migrations from supabase/migrations/ via Supabase CLI...")

    cmd_push = [
        "npx", "-y", "--quiet", "supabase", "db", "push",
        "--include-all",
        f"--remote={target_db_url}",
    ]
    if yes or quiet:
        cmd_push.insert(6, "--yes")

    if quiet:
        result = subprocess.run(cmd_push, cwd=str(root_dir), capture_output=True, text=True)
    else:
        result = subprocess.run(cmd_push, cwd=str(root_dir))

    if result.returncode != 0:
        print("   ❌ Error applying migrations via Supabase CLI.", file=sys.stderr)
        if quiet and result.stderr:
            print(result.stderr, file=sys.stderr)
        return result.returncode

    if quiet:
        print(f"   └── Migrations synchronized ({len(migration_files)} local files active, database up to date)")
    else:
        print("   ✅ Schema migrations synchronized cleanly.")

    if not no_types:
        if not quiet:
            print("\n▶️  Regenerating TypeScript types via Supabase CLI...")
        types_result = subprocess.run(
            ["npx", "-y", "--quiet", "supabase", "gen", "types", "typescript", f"--remote={target_db_url}"],
            cwd=str(root_dir),
            capture_output=True,
            text=True,
        )
        if types_result.returncode == 0:
            types_out = root_dir / "src" / "lib" / "supabase" / "database.types.ts"
            types_out.parent.mkdir(parents=True, exist_ok=True)
            types_out.write_text(types_result.stdout, encoding="utf-8")
            if not quiet:
                print(f"   ✅ TypeScript types written to {types_out.relative_to(root_dir)}")
        else:
            print("   ⚠️  TypeScript type generation failed (non-fatal).", file=sys.stderr)
            if types_result.stderr:
                print(f"   {types_result.stderr.strip()}", file=sys.stderr)

    return 0


class _MigrateCLIArgs(argparse.Namespace):
    db_url: str | None = None
    status: bool = False
    no_types: bool = False
    yes: bool = False


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Apply incremental SQL migrations from supabase/migrations/ via Supabase CLI.",
    )
    _ = parser.add_argument(
        "--db-url",
        default=None,
        help="Custom Postgres connection URL to run migrations against. Overrides environment default.",
    )
    _ = parser.add_argument(
        "--status",
        action="store_true",
        help="List applied and pending migrations without executing.",
    )
    _ = parser.add_argument(
        "--no-types",
        action="store_true",
        help="Skip regenerating TypeScript types after applying migrations.",
    )
    _ = parser.add_argument(
        "-y", "--yes",
        action="store_true",
        help="Skip interactive confirmation prompts when pushing migrations.",
    )
    args = parser.parse_args(namespace=_MigrateCLIArgs())
    code = run_migrations(
        status_only=args.status,
        no_types=args.no_types,
        yes=args.yes,
        db_url=args.db_url,
    )
    sys.exit(code)


if __name__ == "__main__":
    main()
