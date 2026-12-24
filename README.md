# La Rikera

Aplicación web para ver y publicar anuncios. Está pensada para usarse con la API de La Rikera.

## Qué necesitas

- Node.js 20 o superior
- La API funcionando en `http://localhost:9292`

La API debe permitir el origen `http://localhost:5173`.

## Instalación

```bash
cd store_frontend
npm install
```

Si la API no está en `http://localhost:9292`, copia `.env.example` a `.env` y cambia `VITE_API_BASE_URL`.

## Arrancar

```bash
npm run dev
```

Abre `http://localhost:5173` en el navegador.

Cualquier persona puede ver, buscar y filtrar anuncios sin entrar. Publicar, cambiar un anuncio, el perfil y la administración piden una cuenta.

## Cuenta de prueba local

Solo en desarrollo, si la API se cargó con los datos de ejemplo:

- Teléfono: `555000111`
- Contraseña: `admin123`

Esa cuenta es de administración.

## Uso rápido

1. Abre **Anuncios** para ver el catálogo, aunque no hayas entrado.
2. Busca anuncios por nombre, precio, categoría o municipio.
3. Entra o crea una cuenta para publicar, cambiar tus anuncios o ver tu perfil.
4. Publica un anuncio con fotos desde **Publicar**.
5. Revisa o cambia tus datos en **Mi perfil**.

La administración aparece solo si tu cuenta tiene ese permiso.
