"use client"

import { useRef, useState, useEffect } from "react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Camera } from "lucide-react"
import { initials } from "@/lib/utils-extra"
import { saveAvatar, loadAvatar } from "@/lib/avatar-store"

export function AvatarUpload({
  name,
  entityId,
  value,
  onChange,
}: {
  name: string
  /** Stable ID used as the localStorage key (e.g. doctor/patient/user id, or a temp key) */
  entityId: string
  value?: string
  onChange: (storageKey: string) => void
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [preview, setPreview] = useState<string | undefined>(undefined)

  useEffect(() => {
    setPreview(loadAvatar(value))
  }, [value])

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const dataUrl = reader.result as string
      const key = saveAvatar(entityId, dataUrl)
      setPreview(dataUrl)
      onChange(key)
    }
    reader.readAsDataURL(file)
  }

  return (
    <button
      type="button"
      onClick={() => inputRef.current?.click()}
      className="group relative size-20 shrink-0 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      aria-label="Upload avatar"
    >
      <Avatar className="size-20">
        <AvatarImage src={preview || "/placeholder-user.jpg"} alt={name} />
        <AvatarFallback className="text-lg">{initials(name || "U")}</AvatarFallback>
      </Avatar>
      <span className="absolute inset-0 flex items-center justify-center rounded-full bg-black/40 opacity-0 transition-opacity group-hover:opacity-100">
        <Camera className="size-5 text-white" />
      </span>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFile}
      />
    </button>
  )
}
