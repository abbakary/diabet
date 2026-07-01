"use client"

import { ChatAssistant } from "@/components/chat-assistant"
import { PageHeader } from "@/components/ui-kit"

export default function PatientAssistantPage() {
  return (
    <div>
      <PageHeader
        title="AI Chatbot"
        description="Ask anything about food, blood sugar, medication, and lifestyle."
      />
      <ChatAssistant />
    </div>
  )
}
