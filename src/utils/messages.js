const FIELD_LABELS = {
  name: 'El nombre',
  phone: 'El teléfono',
  email: 'El correo',
  password: 'La contraseña',
  price: 'El precio',
  description: 'La descripción',
  status: 'El estado del anuncio',
  category_id: 'La categoría',
  town_id: 'El municipio',
  state_id: 'La provincia',
  user_id: 'El usuario',
  images: 'Las fotos',
  text: 'La búsqueda',
  min_price: 'El precio mínimo',
  max_price: 'El precio máximo',
}

const REQUIRED = {
  name: 'El nombre es obligatorio.',
  phone: 'El teléfono es obligatorio.',
  email: 'El correo es obligatorio.',
  password: 'La contraseña es obligatoria.',
  price: 'El precio es obligatorio.',
  description: 'La descripción es obligatoria.',
  status: 'El estado del anuncio es obligatorio.',
  category_id: 'La categoría es obligatoria.',
  town_id: 'El municipio es obligatorio.',
  state_id: 'La provincia es obligatoria.',
  user_id: 'El usuario es obligatorio.',
  images: 'Las fotos son obligatorias.',
  text: 'La búsqueda es obligatoria.',
  min_price: 'El precio mínimo es obligatorio.',
  max_price: 'El precio máximo es obligatorio.',
}

function requiredMessage(field) {
  return REQUIRED[field] || 'Este dato es obligatorio.'
}

function translateRule(field, rule) {
  const label = FIELD_LABELS[field] || 'Este dato'
  const text = rule.trim()

  if (text === 'is in invalid format' || text === 'is in invalid format.') {
    if (field === 'email') return 'El correo no tiene un formato válido.'
    if (field === 'phone') return 'El teléfono no tiene un formato válido.'
    return `${label} no tiene un formato válido.`
  }
  if (
    text === 'must be filled'
    || text === 'is missing'
    || text === 'is empty'
    || text === 'must be filled.'
  ) {
    return requiredMessage(field)
  }
  const min = text.match(/^size cannot be less than (\d+)/)
  if (min) return `${label} debe tener al menos ${min[1]} caracteres.`
  const max = text.match(/^size cannot be greater than (\d+)/)
  if (max) return `${label} no puede tener más de ${max[1]} caracteres.`
  if (text === 'must be greater than 0') return `${label} debe ser mayor que 0.`
  const greater = text.match(/^must be greater than (.+)$/)
  if (greater) return `${label} debe ser mayor que ${greater[1]}.`
  const atLeast = text.match(/^must be greater than or equal to (.+)$/)
  if (atLeast) return `${label} debe ser mayor o igual que ${atLeast[1]}.`
  const atMost = text.match(/^must be less than or equal to (.+)$/)
  if (atMost) return `${label} debe ser menor o igual que ${atMost[1]}.`
  const bytes = text.match(/^must be at most (\d+) bytes$/)
  if (bytes) return `${label} es demasiado larga.`
  if (text.startsWith('must be one of')) return `${label} no es una opción válida.`
  return `${label}: ${text}`
}

function translatePart(part) {
  const grape = part.match(/^([a-z_]+) is (missing|empty|invalid)$/)
  if (grape) {
    const label = FIELD_LABELS[grape[1]] || 'Este dato'
    if (grape[2] === 'invalid') return `${label} no es válido.`
    return requiredMessage(grape[1])
  }

  const split = part.indexOf(':')
  if (split === -1) return part
  const field = part.slice(0, split).trim()
  const rule = part.slice(split + 1).trim()
  if (!/^[a-z_]+$/.test(field)) return part
  return translateRule(field, rule)
}

export function spanishApiMessage(message, status) {
  if (!message) return 'No se pudo completar la acción.'
  if (status === 500 || message === 'Error interno del servidor') {
    return 'No se pudo completar la acción. Revisa los datos e inténtalo de nuevo.'
  }
  if (!message.includes(':') && !/\bis (missing|empty|invalid)\b/.test(message)) return message

  const translated = message
    .split(/[;,]/)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => translatePart(part))

  return [...new Set(translated)].join(' ')
}
