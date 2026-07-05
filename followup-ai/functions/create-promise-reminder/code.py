#input_type_name: CreatePromiseReminderInput
#output_type_name: CreatePromiseReminderResult
#function_name: create-promise-reminder

from pydantic import BaseModel
from lemma_sdk import Pod


class CreatePromiseReminderInput(BaseModel):
    promise_id: str
    lead_id: str
    promise_text: str
    due_date: str
    owner_user_id: str


class CreatePromiseReminderResult(BaseModel):
    notification_id: str
    created: bool


def create_promise_reminder(input: CreatePromiseReminderInput) -> CreatePromiseReminderResult:
    pod = Pod.from_env()

    message = f"Promise due: \"{input.promise_text}\" — was due {input.due_date}"

    record = pod.records.create("notifications", {
        "user_id": input.owner_user_id,
        "type": "promise_due",
        "message": message,
        "lead_id": input.lead_id,
        "read": False
    })

    return CreatePromiseReminderResult(notification_id=record["id"], created=True)
