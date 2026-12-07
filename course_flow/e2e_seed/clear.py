"""
Clear E2E fixture projects and inbox examples without touching unrelated rows.
"""

from __future__ import annotations

from typing import Any

from django.db import transaction

from course_flow.core.models import Outcome, Project, Tag, Thread
from course_flow.e2e_seed.constants import E2E_FIXTURE_PROJECT_TITLE_PREFIX
from course_flow.e2e_seed.notifications import clear_notification_examples


def clear_e2e_fixtures() -> dict[str, Any]:
    """
    Remove fixture project trees and the inbox examples with reserved UUIDs.
    """
    projects = Project.objects.filter(
        title__startswith=E2E_FIXTURE_PROJECT_TITLE_PREFIX,
    )
    outcome_thread_ids = list(
        Outcome.objects.filter(graph__workflow__project__in=projects).values_list(
            "thread_id",
            flat=True,
        )
    )

    with transaction.atomic():
        Tag.objects.filter(project__in=projects).delete()
        deleted = projects.delete()
        notification_count, notification_models = clear_notification_examples()

    thread_ids = [thread_id for thread_id in outcome_thread_ids if thread_id]
    if thread_ids:
        Thread.objects.filter(pk__in=thread_ids).delete()

    return {
        "deleted_by_model": {**deleted[1], **notification_models},
        "total_objects": deleted[0] + notification_count,
    }
