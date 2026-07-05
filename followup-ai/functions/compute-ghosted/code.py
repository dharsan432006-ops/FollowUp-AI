#input_type_name: ComputeGhostedInput
#output_type_name: ComputeGhostedResult
#function_name: compute-ghosted

from pydantic import BaseModel
from datetime import datetime, timezone, timedelta
from lemma_sdk import Pod
from typing import Optional


class ComputeGhostedInput(BaseModel):
    pass


class GhostedLead(BaseModel):
    lead_id: str
    lead_name: str
    days_silent: float
    avg_response_gap_days: float
    is_ghosted: bool


class ComputeGhostedResult(BaseModel):
    ghosted_leads: list[GhostedLead]
    total_checked: int


def compute_ghosted(input: ComputeGhostedInput) -> ComputeGhostedResult:
    pod = Pod.from_env()
    now = datetime.now(timezone.utc)

    active_leads = pod.records.list(
        "leads",
        filters={"stage": {"neq": "won"}, "stage": {"neq": "lost"}}
        # Note: proper filtering depends on API; using broader approach
    )

    ghosted = []
    for lead in active_leads:
        lead_id = lead["id"]

        activities = pod.records.list(
            "activities",
            filters={"lead_id": {"eq": lead_id}},
            order_by="occurred_at",
            limit=50
        )

        incoming_times = []
        for act in activities:
            if act.get("direction") == "incoming" and act.get("occurred_at"):
                t = datetime.fromisoformat(act["occurred_at"].replace("Z", "+00:00"))
                incoming_times.append(t)

        incoming_times.sort(reverse=True)

        days_silent = 999.0
        if incoming_times:
            delta = now - incoming_times[0]
            days_silent = delta.total_seconds() / 86400

        avg_gap = 0.0
        if len(incoming_times) >= 2:
            gaps = []
            for i in range(len(incoming_times) - 1):
                gap = (incoming_times[i] - incoming_times[i + 1]).total_seconds() / 86400
                gaps.append(gap)
            avg_gap = sum(gaps) / len(gaps) if gaps else 0.0

        threshold = max(3 * avg_gap, 7.0) if avg_gap > 0 else 7.0
        is_ghosted = days_silent > threshold

        if is_ghosted != lead.get("is_ghosted", False):
            pod.records.update("leads", lead_id, {"is_ghosted": is_ghosted})
            if is_ghosted:
                pod.records.create("notifications", {
                    "user_id": lead.get("owner_user_id"),
                    "type": "ghosted_detected",
                    "message": f"Lead {lead.get('contact_id')} has gone silent — {days_silent:.0f} days without reply.",
                    "lead_id": lead_id,
                    "read": False
                })

        ghosted.append(GhostedLead(
            lead_id=lead_id,
            lead_name=str(lead.get("contact_id", "")),
            days_silent=round(days_silent, 1),
            avg_response_gap_days=round(avg_gap, 1),
            is_ghosted=is_ghosted
        ))

    return ComputeGhostedResult(
        ghosted_leads=[g for g in ghosted if g.is_ghosted],
        total_checked=len(active_leads)
    )
