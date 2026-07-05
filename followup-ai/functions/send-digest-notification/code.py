#input_type_name: SendDigestNotificationInput
#output_type_name: SendDigestNotificationResult
#function_name: send-digest-notification

from pydantic import BaseModel
from lemma_sdk import Pod


class DigestItem(BaseModel):
    type: str
    lead_id: str
    text: str


class UserDigest(BaseModel):
    user_id: str
    items: list[DigestItem]
    item_count: int


class SendDigestNotificationInput(BaseModel):
    user_id: str
    items: list[DigestItem]
    item_count: int


class SendDigestNotificationResult(BaseModel):
    notifications_created: int


def send_digest_notification(input: SendDigestNotificationInput) -> SendDigestNotificationResult:
    pod = Pod.from_env()
    count = 0

    summary = f"Daily digest: {input.item_count} items"
    pod.records.create("notifications", {
        "user_id": input.user_id,
        "type": "daily_digest",
        "message": summary,
        "lead_id": None,
        "read": False
    })
    count += 1

    for item in input.items:
        pod.records.create("notifications", {
            "user_id": input.user_id,
            "type": f"digest_{item.type}",
            "message": item.text,
            "lead_id": item.lead_id,
            "read": False
        })
        count += 1

    return SendDigestNotificationResult(notifications_created=count)
