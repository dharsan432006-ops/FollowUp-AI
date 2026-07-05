#input_type_name: CheckLeadActivityInput
#output_type_name: CheckLeadActivityResult
#function_name: check-lead-activity

from pydantic import BaseModel
from datetime import datetime
from lemma_sdk import Pod


class CheckLeadActivityInput(BaseModel):
    lead_id: str
    since_timestamp: str  # ISO 8601


class CheckLeadActivityResult(BaseModel):
    has_activity: bool
    total_activities: int
    incoming_messages: int


def check_lead_activity(input: CheckLeadActivityInput) -> CheckLeadActivityResult:
    pod = Pod.from_env()
    since = datetime.fromisoformat(input.since_timestamp)

    records = pod.records.list(
        "activities",
        filters={
            "lead_id": {"eq": input.lead_id},
            "created_at": {"gte": since.isoformat()}
        }
    )

    incoming = [
        r for r in records
        if r.get("direction") == "incoming"
    ]

    return CheckLeadActivityResult(
        has_activity=len(incoming) > 0,
        total_activities=len(records),
        incoming_messages=len(incoming)
    )
