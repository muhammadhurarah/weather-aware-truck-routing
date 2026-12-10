"""Vercel serverless entry point: exposes the Django WSGI app as `app`.

On each cold start it applies pending migrations (guarded by a Postgres advisory lock so parallel cold
starts never race), because Vercel has no separate release step. Set RUN_MIGRATIONS_ON_START=0 to skip.
"""
import logging
import os
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings.production")

import django  # noqa: E402

django.setup()

_MIGRATION_LOCK_ID = 727001


def _migrate() -> None:
    if os.environ.get("RUN_MIGRATIONS_ON_START", "1") != "1":
        return
    from django.core.management import call_command
    from django.db import connection

    postgres = connection.vendor == "postgresql"
    try:
        if postgres:
            with connection.cursor() as cur:
                cur.execute("SELECT pg_advisory_lock(%s)", [_MIGRATION_LOCK_ID])
        try:
            call_command("migrate", interactive=False, verbosity=0)
        finally:
            if postgres:
                with connection.cursor() as cur:
                    cur.execute("SELECT pg_advisory_unlock(%s)", [_MIGRATION_LOCK_ID])
    except Exception:  # keep serving; the error is visible in the Vercel function logs
        logging.getLogger(__name__).exception("Startup migration failed")
    finally:
        connection.close()


_migrate()

from django.core.wsgi import get_wsgi_application  # noqa: E402

app = get_wsgi_application()
