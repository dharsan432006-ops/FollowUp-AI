#input_type_name: GetPreviousStageInput
#output_type_name: GetPreviousStageResult
#function_name: get-previous-stage

from pydantic import BaseModel
from lemma_sdk import Pod


class GetPreviousStageInput(BaseModel):
    lead_id: str
    new_stage: str


class GetPreviousStageResult(BaseModel):
    old_stage: str
    new_stage: str
    stage_changed: bool


def get_previous_stage(input: GetPreviousStageInput) -> GetPreviousStageResult:
    pod = Pod.from_env()

    activities = pod.records.list(
        "activities",
        filters={
            "lead_id": {"eq": input.lead_id},
            "type": {"eq": "stage_change"}
        },
        order_by="occurred_at DESC",
        limit=1
    )

    old_stage = "new"
    if activities:
        content = activities[0].get("content", "")
        # content format: "Moved from {old} to {new}"
        parts = content.split(" to ")
        if len(parts) == 2:
            old_stage = parts[0].replace("Moved from ", "")

    return GetPreviousStageResult(
        old_stage=old_stage,
        new_stage=input.new_stage,
        stage_changed=old_stage != input.new_stage
    )
