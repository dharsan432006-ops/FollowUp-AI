#input_type_name: FindDuePromisesInput
#output_type_name: FindDuePromisesResult
#function_name: find-due-promises

from pydantic import BaseModel
from datetime import date, timezone, datetime
from lemma_sdk import Pod


class FindDuePromisesInput(BaseModel):
    pass


class PromiseItem(BaseModel):
    id: str
    lead_id: str
    text: str
    due_date: str
    owner_user_id: str


class FindDuePromisesResult(BaseModel):
    promises: list[PromiseItem]
    count: int


def find_due_promises(input: FindDuePromisesInput) -> FindDuePromisesResult:
    pod = Pod.from_env()
    today = date.today().isoformat()

    all_promises = pod.records.list(
        "promises",
        filters={"fulfilled": {"eq": False}},
        limit=500
    )

    due = []
    for p in all_promises:
        if p.get("due_date") and p["due_date"] <= today:
            lead = pod.records.get("leads", p["lead_id"])
            owner_id = lead.get("owner_user_id", "") if lead else ""
            due.append(PromiseItem(
                id=p["id"],
                lead_id=p["lead_id"],
                text=p["text"],
                due_date=p["due_date"],
                owner_user_id=owner_id
            ))

    return FindDuePromisesResult(promises=due, count=len(due))
