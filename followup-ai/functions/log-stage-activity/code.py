#input_type_name: LogStageActivityInput
#output_type_name: LogStageActivityResult
#function_name: log-stage-activity

from pydantic import BaseModel
from datetime import datetime, timezone
from lemma_sdk import Pod


class LogStageActivityInput(BaseModel):
    lead_id: str
    old_stage: str
    new_stage: str
    user_id: str


class LogStageActivityResult(BaseModel):
    activity_id: str


def log_stage_activity(input: LogStageActivityInput) -> LogStageActivityResult:
    pod = Pod.from_env()
    now = datetime.now(timezone.utc)

    record = pod.records.create("activities", {
        "lead_id": input.lead_id,
        "type": "stage_change",
        "content": f"Moved from {input.old_stage} to {input.new_stage}",
        "occurred_at": now.isoformat(),
        "created_by_user_id": input.user_id
    })

    return LogStageActivityResult(activity_id=record["id"])
