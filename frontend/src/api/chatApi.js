const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '')

async function postJson(path, bodyPayload) {
  let response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(bodyPayload),
    })
  } catch {
    const networkError = new Error(
      'Could not connect to the Yojana Saathi server. Please check your connection and try again.'
    )
    networkError.code = 'NETWORK_ERROR'
    throw networkError
  }

  let data = null
  try {
    data = await response.json()
  } catch {
    data = null
  }

  if (!response.ok) {
    const detail =
      data && typeof data.detail === 'string'
        ? data.detail
        : `Request failed with status ${response.status}.`
    const apiError = new Error(detail)
    apiError.status = response.status
    throw apiError
  }

  return data
}

export async function startChatSession({ language = 'en', profileSeed = null } = {}) {
  const payload = { language }
  if (profileSeed) {
    payload.profile_seed = profileSeed
  }
  return postJson('/api/chat/session', payload)
}

export async function sendChatMessage({
  sessionId = null,
  message,
  language = 'en',
  profileSeed = null,
}) {
  const payload = {
    session_id: sessionId,
    message,
    language,
  }
  if (profileSeed) {
    payload.profile_seed = profileSeed
  }
  return postJson('/api/chat/message', payload)
}
