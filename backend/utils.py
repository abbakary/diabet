import random
import string
from fastapi import HTTPException


def uid(prefix: str) -> str:
    suffix = "".join(random.choices(string.ascii_lowercase + string.digits, k=7))
    return f"{prefix}-{suffix}"


def not_found(entity: str):
    raise HTTPException(status_code=404, detail=f"{entity} not found")
