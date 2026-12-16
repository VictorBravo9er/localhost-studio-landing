"""LocalHost Studio — Script Environment Helper

Loads environment variables from project .env files and exposes
common database connection values used across all scripts/.
"""

import os
import re
from pathlib import Path

try:
    from dotenv import load_dotenv
    _has_dotenv = True
except ImportError:
    _has_dotenv = False

_scripts_dir = Path(__file__).resolve().parent
_root_dir = _scripts_dir.parent

# Load the first .env file found, in priority order:
# .env.local takes precedence for local development, followed by .env.dev, .env, and scripts/.env
for _env_file in (
    _root_dir / ".env.local",
    _root_dir / ".env.dev",
    _scripts_dir / ".env",
    _root_dir / ".env",
):
    if _env_file.exists():
        if _has_dotenv:
            if load_dotenv(_env_file, override=False):
                break
        break  # file exists but dotenv not installed — os.getenv still reads process env


POSTGRES_URI: str = (
    os.getenv("DEV_POSTGRES_URI")
    or os.getenv("POSTGRES_URI")
    or "postgresql://postgres:postgres@localhost:54322/postgres"
)


def resolve_supabase_project_ref() -> str | None:
    """Resolves the Supabase Project Reference ID from environment or linked config."""
    explicit_ref = (
        os.getenv("DEV_SUPABASE_PROJECT_REF")
        or os.getenv("SUPABASE_PROJECT_REF")
        or os.getenv("SUPABASE_PROJECT_ID")
    )
    if explicit_ref:
        return explicit_ref.strip()

    for url_var in (
        "VITE_DEV_SUPABASE_URL",
        "DEV_SUPABASE_URL",
        "VITE_SUPABASE_URL",
        "SUPABASE_URL",
    ):
        url_val = os.getenv(url_var, "")
        match = re.search(r"https://([a-z0-9]+)\.supabase\.co", url_val)
        if match:
            return match.group(1)

    uri_match = re.search(
        r"(?:postgres\.|db\.)([a-z0-9]+)(?:[:@]|(?:\.supabase\.co))", POSTGRES_URI
    )
    if uri_match:
        return uri_match.group(1)

    temp_ref_file = _root_dir / "supabase" / ".temp" / "project-ref"
    if temp_ref_file.exists():
        ref_text = temp_ref_file.read_text(encoding="utf-8").strip()
        if ref_text:
            return ref_text

    return None
