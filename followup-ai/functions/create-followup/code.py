#input_type_name: CreateFollowupInput
#output_type_name: CreateFollowupResult
#function_name: create-followup

from pydantic import BaseModel
from datetime import datetime, timezone, timedelta
from lemma_sdk import Pod


class CreateFollowupInput(BaseModel):
    lead_id: str
    reason: str


class CreateFollowupResult(BaseModel):
    followup_id: str
    scheduled_for: str


def create_followup(input: CreateFollowupInput) -> CreateFollowupResult:
    pod = Pod.from_env()
    now = datetime.now(timezone.utc)
    scheduled = (now + timedelta(hours=24)).isoformat()

    lead = pod.records.get("leads", input.lead_id)
    if not lead:
        raise ValueError(f"Lead {input.lead_id} not found")

    record = pod.records.create("followups", {
        "lead_id": input.lead_id,
        "scheduled_for": scheduled,
        "reason": input.reason,
        "status": "pending"
    })

    pod.records.create("notifications", {
        "user_id": lead.get("owner_user_id"),
        "type": "followup_created",
        "message": f"Follow-up scheduled: {input.reason}",
        "lead_id": input.lead_id,
        "read": False
    })

    return CreateFollowupResult(
        followup_id=record["id"],
        scheduled_for=scheduled
    )
