import { spanishApiMessage } from '../utils/messages'

const API_ROOT = `${(import.meta.env.VITE_API_BASE_URL || 'http://localhost:9292').replace(/\/$/, '')}/api/v1`

export class ApiError extends Error {
  constructor(message, status, code) {
    super(message)
    this.status = status
    this.code = code
  }
}

function buildUrl(path, query) {
  const url = new URL(`${API_ROOT}${path}`)
  if (query) {
    Object.entries(query).forEach(([key, value]) => {
      if (value === undefined || value === null || value === '') return
      url.searchParams.set(key, String(value))
    })
  }
  return url.toString()
}

function readMessage(payload, fallback) {
  if (!payload || typeof payload !== 'object') return fallback
  if (typeof payload.message === 'string' && payload.message) return payload.message
  if (typeof payload.error === 'string' && payload.error) return payload.error
  return fallback
}

export async function api(path, { method = 'GET', query, body, token } = {}) {
  const headers = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  let response
  try {
    response = await fetch(buildUrl(path, query), {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError('No se pudo conectar con el servidor. Revisa que la API esté encendida.', 0, 'NETWORK')
  }

  const text = await response.text()
  let payload = null
  if (text) {
    try {
      payload = JSON.parse(text)
    } catch {
      payload = null
    }
  }

  if (!response.ok) {
    throw new ApiError(
      spanishApiMessage(readMessage(payload, 'No se pudo completar la acción.'), response.status),
      response.status,
      payload?.code || 'ERROR',
    )
  }

  return payload
}
