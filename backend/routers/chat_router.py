from __future__ import annotations
import time
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
import ollama

import database as db
from auth import get_current_user
from models import ChatThread, ChatMessage, ChatRequest, ChatResponse, AppUser
from utils import uid

router = APIRouter(prefix="/chat", tags=["chat"])

MODEL = "llama3.2:latest"

SYSTEM_PROMPT = (
    "You are Oliana, an expert AI assistant specialising in diabetes management. "
    "You provide clear, evidence-based guidance on blood sugar control, nutrition, "
    "exercise, medications, and lifestyle adjustments for people with Type 1, Type 2, "
    "Gestational, and Pre-diabetes. Always recommend consulting a healthcare professional "
    "for personal medical decisions. Keep answers concise and friendly."
)


def _get_or_create_thread(thread_id: str | None, user_id: str, title: str) -> ChatThread:
    if thread_id:
        t = db.get_chat_thread_by_id(thread_id)
        if t and t.user_id == user_id:
            return t
    new_thread = ChatThread(
        id=uid("th"), user_id=user_id,
        title=title[:60], updated_at=int(time.time() * 1000),
        messages=[],
    )
    created_thread = db.create_chat_thread(new_thread)
    return created_thread


# ── List threads for current user ──────────────────────────────────────────
@router.get("/threads", response_model=list[ChatThread])
def list_threads(current: AppUser = Depends(get_current_user)):
    all_threads = db.get_all_chat_threads()
    user_threads = [t for t in all_threads if t.user_id == current.id]
    return sorted(
        user_threads,
        key=lambda t: t.updated_at, reverse=True,
    )


@router.delete("/threads/{thread_id}", status_code=204)
def delete_thread(thread_id: str, current: AppUser = Depends(get_current_user)):
    all_threads = db.get_all_chat_threads()
    t = next((t for t in all_threads if t.id == thread_id and t.user_id == current.id), None)
    if not t:
        raise HTTPException(404, "Thread not found")
    success = db.delete_chat_thread(thread_id)
    if not success:
        raise HTTPException(404, "Thread not found")


@router.patch("/threads/{thread_id}/rename", response_model=ChatThread)
def rename_thread(thread_id: str, body: dict,
                  current: AppUser = Depends(get_current_user)):
    all_threads = db.get_all_chat_threads()
    t = next((t for t in all_threads if t.id == thread_id and t.user_id == current.id), None)
    if not t:
        raise HTTPException(404, "Thread not found")
    new_title = body.get("title", t.title)[:60]
    updated_thread = db.update_chat_thread(thread_id, {"title": new_title})
    if not updated_thread:
        raise HTTPException(404, "Thread not found")
    return updated_thread


# ── Non-streaming chat (full response) ─────────────────────────────────────
@router.post("", response_model=ChatResponse)
def chat(body: ChatRequest, current: AppUser = Depends(get_current_user)):
    thread = _get_or_create_thread(body.thread_id, current.id, body.message)

    # Persist user message
    user_msg = ChatMessage(id=uid("m"), role="user",
                           content=body.message, ts=int(time.time() * 1000))
    updated_thread = db.add_chat_message(thread.id, user_msg)
    if not updated_thread:
        raise HTTPException(404, "Thread not found")
    thread = updated_thread

    # Build message history for Ollama
    messages = [{"role": "system", "content": SYSTEM_PROMPT}]
    for m in thread.messages[-20:]:          # last 20 messages for context window
        messages.append({"role": m.role, "content": m.content})

    try:
        response = ollama.chat(model=MODEL, messages=messages)
        reply_text = response["message"]["content"]
    except ollama.ResponseError as e:
        raise HTTPException(500, f"Ollama error: {e.error}")
    except Exception as e:
        raise HTTPException(500, str(e))

    # Persist assistant reply
    assistant_msg = ChatMessage(id=uid("m"), role="assistant",
                                content=reply_text, ts=int(time.time() * 1000))
    updated_thread = db.add_chat_message(thread.id, assistant_msg)

    return ChatResponse(response=reply_text, thread_id=thread.id)


# ── Streaming chat (SSE) ───────────────────────────────────────────────────
@router.post("/stream")
def chat_stream(body: ChatRequest, current: AppUser = Depends(get_current_user)):
    thread = _get_or_create_thread(body.thread_id, current.id, body.message)

    user_msg = ChatMessage(id=uid("m"), role="user",
                           content=body.message, ts=int(time.time() * 1000))
    updated_thread = db.add_chat_message(thread.id, user_msg)
    if not updated_thread:
        raise HTTPException(404, "Thread not found")
    thread = updated_thread

    messages = [{"role": "system", "content": SYSTEM_PROMPT}]
    for m in thread.messages[-20:]:
        messages.append({"role": m.role, "content": m.content})

    def generate():
        full_reply = []
        try:
            stream = ollama.chat(model=MODEL, messages=messages, stream=True)
            # first event carries the thread id so the client can track it
            yield f"data: {{\"thread_id\": \"{thread.id}\"}}\n\n"
            for chunk in stream:
                token = chunk["message"]["content"]
                if token:
                    full_reply.append(token)
                    # escape newlines inside SSE data field
                    safe = token.replace("\n", "\\n")
                    yield f"data: {safe}\n\n"
        except Exception as e:
            yield f"data: [ERROR] {e}\n\n"
        finally:
            # persist full reply
            if full_reply:
                assistant_msg = ChatMessage(
                    id=uid("m"), role="assistant",
                    content="".join(full_reply), ts=int(time.time() * 1000),
                )
                db.add_chat_message(thread.id, assistant_msg)
            yield "data: [DONE]\n\n"

    return StreamingResponse(generate(), media_type="text/event-stream")
