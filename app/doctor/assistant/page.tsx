"use client"

import { ChatAssistant } from "@/components/chat-assistant"
import { PageHeader } from "@/components/ui-kit"

export default function DoctorAssistantPage() {
  return (
    <div>
      <PageHeader
        title="AI Assistant"
        description="Get quick diabetes care guidance and patient education resources."
      />
      <ChatAssistant />
    </div>
  )
}
