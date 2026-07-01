import { useState, useEffect } from "react"

const PREFIX = "dms-avatar-"

export function saveAvatar(id: string, dataUrl: string): string {
  try {
    localStorage.setItem(`${PREFIX}${id}`, dataUrl)
  } catch {
    // quota still exceeded for a single image — nothing we can do
  }
  return `${PREFIX}${id}`
}

/** Moves an avatar from one key to another (used when a temp id is replaced by a real id) */
export function migrateAvatar(fromKey: string, toId: string): string {
  if (!fromKey.startsWith(PREFIX)) return fromKey // public path, nothing to migrate
  const data = localStorage.getItem(fromKey)
  if (!data) return fromKey
  localStorage.removeItem(fromKey)
  return saveAvatar(toId, data)
}

export function loadAvatar(key?: string): string | undefined {
  if (!key) return undefined
  if (!key.startsWith(PREFIX)) return key
  return localStorage.getItem(key) ?? undefined
}

// React hook — resolves a storage key to a displayable src, re-renders once on the client
export function useAvatar(key?: string): string {
  const [src, setSrc] = useState("/placeholder-user.jpg")

  useEffect(() => {
    setSrc(loadAvatar(key) ?? "/placeholder-user.jpg")
  }, [key])

  return src
}
