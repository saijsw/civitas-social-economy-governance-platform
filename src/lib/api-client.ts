import { ApiResponse } from "../../shared/types"

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  // Auto-add auth token from localStorage to centralize auth
  let authToken: string | null = null
  try {
    const tokenData = localStorage.getItem('civitas_auth')
    if (tokenData) {
      const parsed = JSON.parse(tokenData)
      authToken = typeof parsed === 'string' ? parsed : parsed.token
    }
  } catch {
    /* Ignore parse errors for safety */
  }

  // Merge headers properly: base Content-Type + auth + caller headers
  const mergedHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(authToken && { Authorization: authToken }),
    ...(init?.headers as Record<string, string> || {})
  }

  const res = await fetch(path, { ...init, headers: mergedHeaders })
  const json = (await res.json()) as ApiResponse<T>
  if (!res.ok || !json.success || json.data === undefined) throw new Error(json.error || 'Request failed')
  return json.data
}