const MAX_BYTES = 1_500_000
const MAX_SIDE = 1400

export function imageSrc(value) {
  if (!value || value === 'default') return ''
  if (value.startsWith('data:')) return value
  if (value.startsWith('/9j/')) return `data:image/jpeg;base64,${value}`
  if (value.startsWith('iVBOR')) return `data:image/png;base64,${value}`
  if (value.startsWith('R0lGOD')) return `data:image/gif;base64,${value}`
  if (value.startsWith('UklGR')) return `data:image/webp;base64,${value}`
  return `data:image/jpeg;base64,${value}`
}

function readFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error('No se pudo leer la imagen.'))
    reader.readAsDataURL(file)
  })
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('La imagen no se pudo abrir.'))
    image.src = src
  })
}

function canvasToJpeg(image, quality) {
  const scale = Math.min(1, MAX_SIDE / Math.max(image.width, image.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(image.width * scale))
  canvas.height = Math.max(1, Math.round(image.height * scale))
  const context = canvas.getContext('2d')
  context.drawImage(image, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/jpeg', quality)
}

function dataUrlBytes(dataUrl) {
  const encoded = dataUrl.split(',')[1] || ''
  return Math.ceil((encoded.length * 3) / 4)
}

export async function fileToApiImage(file) {
  const allowed = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
  if (!allowed.includes(file.type)) {
    throw new Error('Usa una imagen JPEG, PNG, GIF o WEBP.')
  }

  const original = await readFile(file)
  if (file.size <= MAX_BYTES && file.type !== 'image/gif') {
    return original
  }
  if (file.type === 'image/gif') {
    if (file.size > MAX_BYTES) throw new Error('La imagen supera el máximo de 1,5 MB.')
    return original
  }

  const image = await loadImage(original)
  let quality = 0.86
  let result = canvasToJpeg(image, quality)
  while (dataUrlBytes(result) > MAX_BYTES && quality > 0.5) {
    quality -= 0.1
    result = canvasToJpeg(image, quality)
  }
  if (dataUrlBytes(result) > MAX_BYTES) {
    throw new Error('La imagen es demasiado grande. Prueba con otra más liviana.')
  }
  return result
}
