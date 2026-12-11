"""WSGI entry point (gunicorn locally/Docker/Render, and Vercel's Django preset via WSGI_APPLICATION).

On Vercel there is no separate release step, so each cold start applies pending migrations, guarded by a
Postgres advisory lock so parallel cold starts never race. Set RUN_MIGRATIONS_ON_START=0 to skip.
"""
import logging
import os

import django
from django.core.wsgi import get_wsgi_application

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings.production")

_MIGRATION_LOCK_ID = 727001


def _migrate_on_vercel() -> None:
    if not os.environ.get("VERCEL") or os.environ.get("RUN_MIGRATIONS_ON_START", "1") != "1":
        return
    django.setup()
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


_migrate_on_vercel()

application = get_wsgi_application()
