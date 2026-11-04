"""R&V Studio — Script Environment Helper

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

# Load the first .env file found, in priority order
for _env_file in (
    _scripts_dir / ".env",
    _root_dir / ".env",
    _root_dir / ".env.local",
):
    if _env_file.exists():
        if _has_dotenv:
            if load_dotenv(_env_file, override=False):
                break
        break  # file exists but dotenv not installed — os.getenv still reads process env


POSTGRES_URI: str = os.getenv(
    "POSTGRES_URI",
    "postgresql://postgres:postgres@localhost:54322/postgres",
)


def resolve_supabase_project_ref() -> str | None:
    """Resolves the Supabase Project Reference ID from environment or linked config."""
    explicit_ref = os.getenv("SUPABASE_PROJECT_REF") or os.getenv("SUPABASE_PROJECT_ID")
    if explicit_ref:
        return explicit_ref.strip()

    for url_var in ("SUPABASE_URL", "VITE_SUPABASE_URL"):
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
