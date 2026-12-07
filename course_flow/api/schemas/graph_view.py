"""
Graph View read model (flat collections, UUID references).

Not a CRUD entity payload — use primary graph routes for resource fields only.
"""

from __future__ import annotations

from datetime import datetime
from uuid import UUID

from pydantic import Field

from course_flow.api.common.schemas import CamelSchema
from course_flow.api.schemas.permissions import PermissionContextOut
from course_flow.api.schemas.project_subresources import TagListItemOut
from course_flow.api.schemas.workflows import LinkedWorkflowOut
from course_flow.application.credits import CreditNumber
from course_flow.core.enum import ContextClassification, TaskClassification


class GraphMetaOut(CamelSchema):
    """
    Graph UUID/revision plus root Workflow fields (graph row has no
    title/author/project).
    """

    uuid: UUID
    workflow_title: str
    author_id: int | None
    workflow_project_id: int | None
    revision_id: int
    date_created: datetime
    modified_on: datetime
    root_workflow_uuid: UUID | None = None
    root_workflow_type: str | None = None
    root_workflow_title: str = ""


class SectionGraphOut(CamelSchema):
    uuid: UUID
    graph_uuid: UUID
    title: str
    title_copy_count: int = 0
    position: int
    thread_uuid: UUID | None = None


class ChannelGraphOut(CamelSchema):
    uuid: UUID
    graph_uuid: UUID
    title: str
    system_label_code: str | None = None
    title_copy_count: int = 0
    colour: str = ""
    position: int
    thread_uuid: UUID | None = None


class OutcomeGraphOut(CamelSchema):
    uuid: UUID
    graph_uuid: UUID
    parent_uuid: UUID | None = None
    order: int
    title: str = ""
    title_copy_count: int = 0
    description: str = ""
    code: str = ""
    tag_ids: list[int] = Field(default_factory=list)
    thread_uuid: UUID | None = None


class NodeGraphOut(CamelSchema):
    uuid: UUID
    node_type: str
    title: str = ""
    title_copy_count: int = 0
    description: str = ""
    context_classification: ContextClassification | None = None
    task_classification: TaskClassification | None = None
    time_required_minutes: int | None = None
    represents_workflow: bool = False
    ponderation_theory_minutes: int | None = None
    ponderation_practice_minutes: int | None = None
    ponderation_individual_minutes: int | None = None
    credits: CreditNumber | None = None
    specific_education: bool = False
    tag_ids: list[int] = Field(default_factory=list)
    section_uuid: UUID | None = None
    channel_uuid: UUID | None = None
    section_row: int | None = None
    workflow_uuid: UUID | None = None
    linked_workflow_uuid: UUID | None = None
    linked_workflow: LinkedWorkflowOut | None = None
    thread_uuid: UUID | None = None
    outcome_uuids: list[UUID] = Field(default_factory=list)


class EdgeGraphOut(CamelSchema):
    """
    Endpoints are node UUIDs; id distinguishes multiple edges between the same pair.
    """

    id: int
    source_node_uuid: UUID
    target_node_uuid: UUID
    title: str = ""
    text_position: int = 50
    line_type: str
    source_port: str
    target_port: str


class ThreadCommentCountOut(CamelSchema):
    thread_uuid: UUID
    comment_count: int


class GraphViewOut(CamelSchema):
    """
    Single round-trip Graph View payload (not nested entity trees).
    """

    graph: GraphMetaOut
    channels: list[ChannelGraphOut]
    sections: list[SectionGraphOut]
    nodes: list[NodeGraphOut]
    edges: list[EdgeGraphOut]
    outcomes: list[OutcomeGraphOut] = Field(default_factory=list)
    tags: list[TagListItemOut] = Field(default_factory=list)
    thread_comment_counts: list[ThreadCommentCountOut] = Field(default_factory=list)
    permissions: PermissionContextOut
    project_permissions: PermissionContextOut | None
