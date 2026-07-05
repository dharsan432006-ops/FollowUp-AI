#input_type_name: CompileDigestInput
#output_type_name: CompileDigestResult
#function_name: compile-digest

from pydantic import BaseModel
from datetime import date, datetime, timezone
from lemma_sdk import Pod


class CompileDigestInput(BaseModel):
    pass


class DigestItem(BaseModel):
    type: str
    lead_id: str
    text: str


class UserDigest(BaseModel):
    user_id: str
    items: list[DigestItem]
    item_count: int


class CompileDigestResult(BaseModel):
    digests: list[UserDigest]
    total_users: int


def compile_digest(input: CompileDigestInput) -> CompileDigestResult:
    pod = Pod.from_env()
    today = date.today().isoformat()
    now = datetime.now(timezone.utc).isoformat()

    all_leads = pod.records.list("leads", limit=500)
    leads_by_id = {l["id"]: l for l in all_leads}
    leads_by_owner: dict[str, list[str]] = {}
    for l in all_leads:
        uid = l.get("owner_user_id")
        if uid:
            leads_by_owner.setdefault(uid, []).append(l["id"])

    all_promises = pod.records.list("promises", filters={"fulfilled": {"eq": False}}, limit=500)
    all_followups = pod.records.list("followups", limit=500)

    user_digests: dict[str, list[DigestItem]] = {}

    for p in all_promises:
        due = p.get("due_date")
        if due and due <= today:
            lead = leads_by_id.get(p.get("lead_id", ""))
            if lead:
                uid = lead.get("owner_user_id")
                if uid:
                    user_digests.setdefault(uid, []).append(DigestItem(
                        type="promise_due",
                        lead_id=p["lead_id"],
                        text=f"Promise due: {p.get('text', '')} (due {due})"
                    ))

    for f in all_followups:
        if f.get("status") == "pending":
            lead = leads_by_id.get(f.get("lead_id", ""))
            if lead:
                uid = lead.get("owner_user_id")
                if uid:
                    user_digests.setdefault(uid, []).append(DigestItem(
                        type="followup_pending",
                        lead_id=f["lead_id"],
                        text=f"Follow-up: {f.get('reason', 'No reason given')}"
                    ))

    for l in all_leads:
        if l.get("is_ghosted") == True:
            uid = l.get("owner_user_id")
            if uid:
                user_digests.setdefault(uid, []).append(DigestItem(
                    type="ghosted_lead",
                    lead_id=l["id"],
                    text=f"Ghosted lead: {l.get('name', 'Unknown')} — needs re-engagement"
                ))

    digests = [
        UserDigest(user_id=uid, items=items, item_count=len(items))
        for uid, items in user_digests.items()
    ]

    return CompileDigestResult(digests=digests, total_users=len(digests))
