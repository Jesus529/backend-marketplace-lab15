# Laboratorio 15 Mini Marketplace

Aplicación: https://frontend-marketplace-lab15-indol.vercel.app

Backend: https://backend-marketplace-lab15-jesus529.onrender.com

Repositorios: https://github.com/Jesus529/backend-marketplace-lab15 y https://github.com/Jesus529/frontend-marketplace-lab15

Los cinco productos de demostración se importaron desde el archivo original sql/init-1.sql. Las credenciales de prueba se entregan en el informe privado, fuera del código.

Implementación basada en la guía GLAB S15 con Express, Sequelize, MySQL y Next.js App Router. Conserva ProductStore, los campos nombre, precio y descripcion, la estructura del backend y la respuesta `{ success, message, data }`.

## Ejecutar

1. En `backend-marketplace`, copiar `.env.example` a `.env` y configurar MySQL y un JWT_SECRET aleatorio de al menos 32 caracteres.
2. Ejecutar `npm ci`, configurar las credenciales de los usuarios de demostración en `.env`, ejecutar `npm run seed` y `npm run dev`.
3. En `frontend-marketplace`, copiar `.env.example` a `.env.local`, asignar el mismo JWT_SECRET y NEXT_PUBLIC_API_URL.
4. Ejecutar `npm ci` y `npm run dev`. Abrir http://localhost:3000.

El registro público crea siempre usuarios CUSTOMER. Los usuarios ADMIN se crean exclusivamente mediante el script seed. Las contraseñas se almacenan con bcrypt. La cookie de sesión es HttpOnly y el backend vuelve a comprobar el rol en MySQL antes de modificar productos.

## Rutas

| Ruta | Permiso |
| --- | --- |
| `/login`, `/register` | Público |
| `/`, `/products/[id]` | CUSTOMER o ADMIN |
| `/admin` | ADMIN |
| `GET /api/products`, `GET /api/products/:id`, `GET /api/categories` | Lectura pública de catálogo |
| `POST /api/products`, `PUT /api/products/:id`, `DELETE /api/products/:id` | Token de ADMIN |

## Despliegue

Railway: crear MySQL y usar su conexión TCP pública para acceder desde Render. No usar el hostname privado de Railway fuera de su red.

Render: Web Service, directorio backend-marketplace, build `npm ci`, start `npm start`, health check `/health`. Configurar variables MySQL, JWT_SECRET y CORS_ORIGINS con el dominio exacto de Vercel. Ejecutar seed una vez con las variables SEED_ADMIN y SEED_CUSTOMER; no incluirlas en Git.

Vercel: importar el repositorio frontend, framework Next.js. Configurar NEXT_PUBLIC_API_URL con `https://<backend>.onrender.com/api` y JWT_SECRET idéntico al backend. Redesplegar después de cambiar la URL pública.

Next.js 16 denomina `proxy.ts` al middleware; cumple la protección de rutas pedida en la guía. Se usa Node moderno en vez de Node 18, que ya no es compatible con esta versión de Next.js. `sequelize.sync` crea las tablas; las alteraciones automáticas están desactivadas por defecto.
