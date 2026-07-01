"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { useStore } from "@/components/store-provider"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { chatApi } from "@/lib/api-client"
import { quickPrompts } from "@/lib/assistant"
import { initials } from "@/lib/utils-extra"
import { useAvatar } from "@/lib/avatar-store"
import { Bot, Send, Plus, Sparkles, Trash2 } from "lucide-react"
import { cn } from "@/lib/utils"

const ASSISTANT_AVATAR = "/doctors/sarah-chen.png"

interface LocalMessage {
  id: string
  role: "user" | "assistant"
  content: string
}

interface LocalThread {
  id: string
  title: string
  messages: LocalMessage[]
}

export function ChatAssistant() {
  const { currentUser } = useStore()
  const userAvatarSrc = useAvatar(currentUser?.avatar)

  const [threads, setThreads] = useState<LocalThread[]>([])
  const [activeId, setActiveId] = useState<string | null>(null)
  const [input, setInput] = useState("")
  const [streaming, setStreaming] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)
  const abortRef = useRef<AbortController | null>(null)

  const active = threads.find((t) => t.id === activeId) ?? threads[0] ?? null

  // Load threads from backend on mount
  useEffect(() => {
    chatApi.threads().then((data) => {
      const mapped: LocalThread[] = data.map((t) => ({
        id: t.id,
        title: t.title,
        messages: t.messages.map((m) => ({
          id: m.id, role: m.role, content: m.content,
        })),
      }))
      setThreads(mapped)
      if (mapped.length > 0) setActiveId(mapped[0].id)
    }).catch(() => {/* backend offline – silent */})
  }, [])

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" })
  }, [active?.messages.length, streaming])

  const addLocal = (threadId: string, msg: LocalMessage) => {
    setThreads((prev) =>
      prev.map((t) => t.id === threadId ? { ...t, messages: [...t.messages, msg] } : t)
    )
  }

  const appendToLast = (threadId: string, token: string) => {
    setThreads((prev) =>
      prev.map((t) => {
        if (t.id !== threadId) return t
        const msgs = [...t.messages]
        if (msgs.length === 0) return t
        const last = msgs[msgs.length - 1]
        if (last.role !== "assistant") return t
        msgs[msgs.length - 1] = { ...last, content: last.content + token }
        return { ...t, messages: msgs }
      })
    )
  }

  const send = async (text: string) => {
    const trimmed = text.trim()
    if (!trimmed || streaming) return
    setInput("")

    // Optimistically add user message
    const tempUserId = `tmp-${Date.now()}`
    let threadId = active?.id ?? null

    if (!threadId) {
      // create a placeholder thread locally; backend will give us the real id
      const placeholder: LocalThread = {
        id: tempUserId, title: trimmed.slice(0, 40), messages: [],
      }
      setThreads((prev) => [placeholder, ...prev])
      setActiveId(tempUserId)
      threadId = tempUserId
    }

    addLocal(threadId, { id: tempUserId, role: "user", content: trimmed })

    // Placeholder assistant bubble
    const tempAiId = `tmp-ai-${Date.now()}`
    addLocal(threadId, { id: tempAiId, role: "assistant", content: "" })

    setStreaming(true)
    abortRef.current = new AbortController()

    try {
      const res = await chatApi.stream(trimmed, threadId === tempUserId ? undefined : threadId)
      if (!res.body) throw new Error("No body")

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let realThreadId = threadId
      let buffer = ""

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split("\n")
        buffer = lines.pop() ?? ""

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue
          const payload = line.slice(6)
          if (payload === "[DONE]") break

          // First SSE carries thread_id JSON
          if (payload.startsWith("{")) {
            try {
              const meta = JSON.parse(payload)
              if (meta.thread_id && meta.thread_id !== threadId) {
                realThreadId = meta.thread_id
                // rename the placeholder thread id
                setThreads((prev) =>
                  prev.map((t) =>
                    t.id === threadId ? { ...t, id: realThreadId } : t
                  )
                )
                setActiveId(realThreadId)
              }
            } catch { /* ignore */ }
            continue
          }

          // Regular token – unescape newlines
          const token = payload.replace(/\\n/g, "\n")
          appendToLast(realThreadId, token)
        }
      }
    } catch (e: unknown) {
      if (e instanceof Error && e.name !== "AbortError") {
        appendToLast(threadId, "\n\n_(Could not reach the AI backend. Make sure FastAPI + Ollama are running.)_")
      }
    } finally {
      setStreaming(false)
    }
  }

  const startNew = () => {
    const placeholder: LocalThread = {
      id: `new-${Date.now()}`, title: "New conversation", messages: [],
    }
    setThreads((prev) => [placeholder, ...prev])
    setActiveId(placeholder.id)
  }

  const deleteThread = async (id: string) => {
    setThreads((prev) => prev.filter((t) => t.id !== id))
    if (activeId === id) setActiveId(threads.find((t) => t.id !== id)?.id ?? null)
    await chatApi.deleteThread(id).catch(() => {})
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[260px_1fr]">
      {/* Sidebar */}
      <aside className="hidden flex-col rounded-xl border border-border bg-card lg:flex">
        <div className="border-b border-border p-3">
          <Button onClick={startNew} className="w-full" size="sm">
            <Plus className="size-4" /> New conversation
          </Button>
        </div>
        <div className="flex-1 space-y-1 overflow-y-auto p-2">
          {threads.length === 0 ? (
            <p className="px-2 py-3 text-xs text-muted-foreground">No conversations yet.</p>
          ) : (
            threads.map((t) => (
              <div key={t.id} className="group flex items-center gap-1">
                <button
                  onClick={() => setActiveId(t.id)}
                  className={cn(
                    "min-w-0 flex-1 truncate rounded-lg px-3 py-2 text-left text-sm transition-colors",
                    t.id === active?.id
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-muted",
                  )}
                >
                  {t.title}
                </button>
                <button
                  onClick={() => deleteThread(t.id)}
                  aria-label="Delete thread"
                  className="hidden shrink-0 rounded p-1 text-muted-foreground hover:text-destructive group-hover:block"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      </aside>

      {/* Chat panel */}
      <div className="flex h-[70vh] flex-col rounded-xl border border-border bg-card">
        <div className="flex items-center gap-3 border-b border-border px-5 py-3">
          <Avatar className="size-9">
            <AvatarFallback><Bot className="size-4" /></AvatarFallback>
          </Avatar>
          <div>
            <div className="font-semibold text-foreground">Ask Oliana</div>
            <div className="text-xs text-muted-foreground">Powered by Ollama · llama3.2</div>
          </div>
          <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-success/15 px-2.5 py-1 text-xs font-medium text-success">
            <Sparkles className="size-3" /> Online
          </span>
        </div>

        <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
          {!active || active.messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
              <Avatar className="size-14">
                <AvatarFallback><Bot className="size-6" /></AvatarFallback>
              </Avatar>
              <div>
                <p className="font-semibold text-foreground">Hi! How can I help you today?</p>
                <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                  Ask me about foods, blood sugar, exercise, or managing diabetes.
                </p>
              </div>
            </div>
          ) : (
            active.messages.map((m) => (
              <div
                key={m.id}
                className={cn("flex items-end gap-2", m.role === "user" ? "justify-end" : "justify-start")}
              >
                {m.role === "assistant" && (
                  <Avatar className="size-8 shrink-0">
                    <AvatarImage src={ASSISTANT_AVATAR} alt="" />
                    <AvatarFallback><Bot className="size-4" /></AvatarFallback>
                  </Avatar>
                )}
                <div
                  className={cn(
                    "max-w-[78%] whitespace-pre-line rounded-2xl px-4 py-2.5 text-sm",
                    m.role === "user"
                      ? "rounded-br-sm bg-primary text-primary-foreground"
                      : "rounded-bl-sm bg-muted text-foreground",
                  )}
                >
                  {m.content || (
                    <span className="flex gap-1">
                      <span className="size-2 animate-bounce rounded-full bg-muted-foreground/60 [animation-delay:-0.3s]" />
                      <span className="size-2 animate-bounce rounded-full bg-muted-foreground/60 [animation-delay:-0.15s]" />
                      <span className="size-2 animate-bounce rounded-full bg-muted-foreground/60" />
                    </span>
                  )}
                </div>
                {m.role === "user" && (
                  <Avatar className="size-8 shrink-0">
                    <AvatarImage src={userAvatarSrc} alt="" />
                    <AvatarFallback>{initials(currentUser?.name ?? "U")}</AvatarFallback>
                  </Avatar>
                )}
              </div>
            ))
          )}
        </div>

        {/* Quick prompts */}
        <div className="flex flex-wrap gap-2 border-t border-border px-5 py-3">
          {quickPrompts.map((q) => (
            <button
              key={q.label}
              onClick={() => send(q.prompt)}
              disabled={streaming}
              className="rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-accent disabled:opacity-50"
            >
              {q.label}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => { e.preventDefault(); send(input) }}
          className="flex items-center gap-2 border-t border-border p-3"
        >
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your question…"
            className="flex-1"
            disabled={streaming}
          />
          <Button type="submit" size="icon" aria-label="Send" disabled={streaming}>
            <Send className="size-4" />
          </Button>
        </form>
      </div>
    </div>
  )
}
