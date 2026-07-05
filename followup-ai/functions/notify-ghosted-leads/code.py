#input_type_name: NotifyGhostedLeadsInput
#output_type_name: NotifyGhostedLeadsResult
#function_name: notify-ghosted-leads

from pydantic import BaseModel
from lemma_sdk import Pod


class GhostedLeadSummary(BaseModel):
    lead_id: str
    lead_name: str
    days_silent: float
    avg_response_gap_days: float


class NotifyGhostedLeadsInput(BaseModel):
    ghosted_leads: list[GhostedLeadSummary]


class NotifyGhostedLeadsResult(BaseModel):
    notifications_created: int


def notify_ghosted_leads(input: NotifyGhostedLeadsInput) -> NotifyGhostedLeadsResult:
    pod = Pod.from_env()
    count = 0

    for gl in input.ghosted_leads:
        lead = pod.records.get("leads", gl.lead_id)
        if not lead:
            continue

        pod.records.create("notifications", {
            "user_id": lead.get("owner_user_id"),
            "type": "ghosted_alert",
            "message": f"Lead {gl.lead_name} has gone silent — {gl.days_silent:.0f} days without reply (normally replies within {gl.avg_response_gap_days:.0f}d). Time to re-engage.",
            "lead_id": gl.lead_id,
            "read": False
        })
        count += 1

    return NotifyGhostedLeadsResult(notifications_created=count)
