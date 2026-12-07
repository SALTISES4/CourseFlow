"""
Generate or clear deterministic local-development and E2E fixture data.
"""

from __future__ import annotations

import json
from pathlib import Path

from django.core.management.base import BaseCommand, CommandError

from course_flow.e2e_seed.clear import clear_e2e_fixtures
from course_flow.e2e_seed.notifications import seed_notification_inboxes
from course_flow.e2e_seed.orchestrator import (
    clear_then_seed_e2e_fixtures,
    generate_e2e_fixtures,
)


class Command(BaseCommand):
    help = "Create or clear deterministic E2E fixture projects and inbox examples."

    def add_arguments(self, parser) -> None:
        parser.add_argument(
            "--clear",
            action="store_true",
            help="Remove fixture-owned project trees and inbox examples.",
        )
        parser.add_argument(
            "--notifications-only",
            action="store_true",
            help="Refresh tagged inbox examples for existing fixture accounts.",
        )
        parser.add_argument(
            "--clear-and-seed",
            action="store_true",
            help="Clear E2E fixtures, then generate the canonical fixture set.",
        )
        parser.add_argument(
            "--json",
            action="store_true",
            help="Print machine-readable JSON only.",
        )
        parser.add_argument(
            "--manifest-path",
            type=str,
            default="",
            help=(
                "Write the fixture manifest JSON to this path "
                "(e.g. tests/.playwright-fixtures/workflow.json)."
            ),
        )

    def handle(self, *args, **options) -> None:
        clear_flag = options["clear"]
        clear_and_seed = options["clear_and_seed"]
        manifest_raw = (options["manifest_path"] or "").strip()
        manifest_path = Path(manifest_raw) if manifest_raw else None

        if options["notifications_only"]:
            if clear_flag or clear_and_seed or manifest_path is not None:
                raise CommandError(
                    "--notifications-only refreshes inbox examples only."
                )
            try:
                result = {"assets": seed_notification_inboxes()}
            except ValueError as exc:
                raise CommandError(str(exc)) from exc
            self.stdout.write(
                json.dumps(result, indent=2 if not options["json"] else None)
            )
            return

        if clear_flag and not clear_and_seed:
            summary = clear_e2e_fixtures()
            msg = f"Cleared E2E fixtures (total objects removed): {summary['total_objects']}"
            self.stdout.write(msg)
            if options["json"]:
                self.stdout.write(json.dumps(summary, default=str))
            return

        if clear_and_seed:
            result = clear_then_seed_e2e_fixtures(manifest_path=manifest_path)
        else:
            result = generate_e2e_fixtures(manifest_path=manifest_path)

        payload = json.dumps(result, indent=2 if not options["json"] else None)
        self.stdout.write(payload)
