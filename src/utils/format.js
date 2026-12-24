export const AD_STATUSES = ['Se vende', 'Se alquila', 'Vendido', 'Alquilado', 'Reservado']

export function formatPrice(value) {
  const number = Number(value)
  if (Number.isNaN(number)) return ''
  return number.toLocaleString('es', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export function cleanName(value) {
  return String(value || '').trim()
}
