"""Inbox examples for E2E actors, with stable identities for refresh and cleanup."""

from dataclasses import dataclass
from datetime import timedelta
from uuid import NAMESPACE_URL, UUID, uuid5

from django.db import transaction
from django.utils import timezone

from course_flow.core.models import Notification, User
from course_flow.core.system_notifications import (
    PROJECT_CONTRIBUTOR_ADDED,
    PROJECT_CONTRIBUTOR_REMOVED,
)
from course_flow.e2e_seed.catalog import require_seed_asset
from course_flow.e2e_seed.constants import (
    E2E_FIXTURE_COMMENTER_EMAIL,
    E2E_FIXTURE_STUDENT_EMAIL,
    E2E_FIXTURE_TEACHER_EMAIL,
)


@dataclass(frozen=True)
class InboxExample:
    age: timedelta
    message_code: str | None = None
    project_title: str | None = None
    is_read: bool = False
    legacy_message: str | None = None


INBOXES: dict[str, tuple[str, tuple[InboxExample, ...]]] = {
    "notification.teacher_inbox": (
        E2E_FIXTURE_TEACHER_EMAIL,
        (
            InboxExample(
                timedelta(seconds=30), PROJECT_CONTRIBUTOR_ADDED, "Curriculum Planning"
            ),
            InboxExample(
                timedelta(minutes=1),
                PROJECT_CONTRIBUTOR_REMOVED,
                "Summer Institute",
                is_read=True,
            ),
            InboxExample(
                timedelta(minutes=59), PROJECT_CONTRIBUTOR_REMOVED, "Course Redesign"
            ),
            InboxExample(
                timedelta(hours=1),
                PROJECT_CONTRIBUTOR_ADDED,
                "Biology 101",
                is_read=True,
            ),
            InboxExample(
                timedelta(hours=9), PROJECT_CONTRIBUTOR_ADDED, "Assessment Design"
            ),
            InboxExample(
                timedelta(days=1),
                PROJECT_CONTRIBUTOR_REMOVED,
                "Digital Pedagogy",
                is_read=True,
            ),
            InboxExample(
                timedelta(days=2), PROJECT_CONTRIBUTOR_ADDED, "Teaching Workshop"
            ),
            InboxExample(
                timedelta(days=7),
                PROJECT_CONTRIBUTOR_ADDED,
                "Learning Objectives",
                is_read=True,
            ),
            InboxExample(
                timedelta(weeks=2), PROJECT_CONTRIBUTOR_REMOVED, "Orientation Program"
            ),
            InboxExample(
                timedelta(weeks=52),
                PROJECT_CONTRIBUTOR_REMOVED,
                "Studio Learning",
                is_read=True,
            ),
            InboxExample(
                timedelta(weeks=104), PROJECT_CONTRIBUTOR_REMOVED, "First-Year Seminar"
            ),
        ),
    ),
    "notification.all_read_inbox": (
        E2E_FIXTURE_COMMENTER_EMAIL,
        (
            InboxExample(
                timedelta(days=2),
                is_read=True,
                legacy_message="The project Digital Learning was shared with you.",
            ),
        ),
    ),
    "notification.empty_inbox": (E2E_FIXTURE_STUDENT_EMAIL, ()),
}


def _fixture_uuid(asset_id: str, position: int) -> UUID:
    return uuid5(NAMESPACE_URL, f"https://courseflow.com/e2e/{asset_id}/{position}")


def clear_notification_examples() -> tuple[int, dict[str, int]]:
    return Notification.objects.filter(
        uuid__in=[
            _fixture_uuid(asset_id, position)
            for asset_id, (_, examples) in INBOXES.items()
            for position in range(len(examples))
        ]
    ).delete()


@transaction.atomic
def seed_notification_inboxes() -> dict[str, dict]:
    emails = [email for email, _ in INBOXES.values()]
    users = User.objects.in_bulk(emails, field_name="email")
    if missing := set(emails) - users.keys():
        raise ValueError(
            f"E2E inbox accounts are missing: {', '.join(sorted(missing))}"
        )

    seeded_at = timezone.now()
    assets = {}
    rows = []
    dates = []
    for asset_id, (email, examples) in INBOXES.items():
        require_seed_asset(asset_id, kind="notification-inbox")
        items = []
        for position, example in enumerate(examples):
            created_at = seeded_at - example.age
            row = Notification(
                uuid=_fixture_uuid(asset_id, position),
                user=users[email],
                message_code=example.message_code,
                message_params=(
                    {"projectTitle": example.project_title}
                    if example.project_title
                    else {}
                ),
                legacy_message=example.legacy_message,
                is_read=example.is_read,
            )
            rows.append(row)
            dates.append(created_at)
            items.append(
                {
                    "uuid": str(row.uuid),
                    "message_code": row.message_code,
                    "is_read": row.is_read,
                    "date_created": created_at.isoformat(),
                }
            )

        assets[asset_id] = {
            "asset_id": asset_id,
            "kind": "notification-inbox",
            "recipient_email": email,
            "path": "/user/notifications",
            "seeded_at": seeded_at.isoformat(),
            "items": items,
        }

    Notification.objects.bulk_create(
        rows,
        update_conflicts=True,
        unique_fields=["uuid"],
        update_fields=[
            "user",
            "message_code",
            "message_params",
            "legacy_message",
            "is_read",
        ],
    )
    for row, created_at in zip(rows, dates, strict=True):
        row.date_created = created_at
    Notification.objects.bulk_update(rows, ["date_created"])
    return assets
