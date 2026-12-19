# Plan: panel de administrador de Beijian Parts

La parte visual de cada pantalla está en
[especificacion-panel.md](especificacion-panel.md). Las dudas de modelos de
motos, en [equivalencias-modelos.md](equivalencias-modelos.md).

## Decisiones (2026-12-18)

| Tema | Decisión |
|---|---|
| Backend | **Propio**: Node + Express + PostgreSQL. Sin Supabase. |
| Administradores | **2**, creados a mano con `npm run admin:crear`. Sin registro desde la página. |
| Stock | **Disponible / agotado** (un interruptor). No se cuentan unidades. |
| Pedidos | **Sí se guardan**. Entran en el plan, después de productos y tienda. |
| Publicación | **Sin decidir.** Por eso el servidor no depende de ningún proveedor: corre en cualquier máquina con Node y PostgreSQL. |

## Cómo queda armado

```
Navegador ──► React (Vite)  ──/api──►  server/ (Express)  ──►  PostgreSQL
                                            │
                                            └── server/uploads/  (fotos subidas)
```

- La página **nunca** habla con la base: solo con el servidor. Toda la
  seguridad está en el servidor.
- En desarrollo, Vite manda `/api` y `/uploads` al servidor (proxy en
  `vite.config.js`), así no hay problemas de CORS.
- En producción, el mismo servidor Express puede entregar también la página
  ya construida (`dist/`): un solo programa para publicar.

## Seguridad

- **Contraseñas** con scrypt (`server/lib/claves.mjs`), mínimo 9 caracteres (bajado a pedido; subirlo antes de publicar).
- **Sesión** en una cookie `httpOnly`, `SameSite=Strict` y `Secure` en
  producción, con un token aleatorio. La base guarda solo el hash del token
  (tabla `sesiones`). Dura 7 días y se puede cerrar desde el panel.
- **Intentos de entrada:** máximo 5 fallidos cada 15 minutos por correo e IP;
  el mismo mensaje para un correo que no existe y para una contraseña mala.
- **Cambios** (POST, PATCH, PUT, DELETE en `/api/admin`): exigen sesión y que la
  cabecera `Origin` sea la de la página.
- **Fotos:** solo JPG, PNG o WebP de hasta 3 MB; se guardan con un nombre que
  pone el servidor, nunca el del archivo subido.
- **Validación** de todo lo que llega, en el servidor. La base además tiene
  sus propias reglas (precios positivos, precio anterior mayor que el actual,
  WhatsApp con formato 57XXXXXXXXXX, etc.).
- **Olvidé mi contraseña:** no hay servidor de correo. Se cambia con
  `npm run admin:clave` (o la cambia el otro administrador, en una fase
  posterior). Si después se configura un correo, se agrega el enlace por email.

## API

| Método y ruta | Quién | Qué hace |
|---|---|---|
| `GET /api/catalogo` | Público | Categorías, productos visibles, tienda y puntos visibles, en una sola respuesta. |
| `POST /api/pedidos` | Público | Guarda un pedido del carrito. El servidor recalcula precios y total con la base (no confía en los del navegador). |
| `POST /api/admin/entrar` · `POST /api/admin/salir` · `GET /api/admin/yo` | — / Admin | Sesión. |
| `GET` · `POST /api/admin/productos` | Admin | Lista (incluye ocultos) y crear. |
| `PATCH` · `DELETE /api/admin/productos/:id` | Admin | Editar (también un solo campo: precio, visible, disponible) y borrar (con su foto). |
| `PATCH /api/admin/productos` | Admin | Cambios en lote: mostrar, ocultar, destacar, agotar. |
| `POST /api/admin/productos/:id/foto` | Admin | Subir la foto (ya recortada y en WebP desde el navegador). |
| `GET /api/admin/productos.csv` | Admin | Respaldo en CSV. |
| `GET` · `PATCH /api/admin/categorias` | Admin | Renombrar y ordenar (no se crean ni borran: su id va en las URL). |
| `GET` · `PUT /api/admin/tienda` | Admin | Datos de la tienda. |
| `GET` · `POST /api/admin/puntos` · `PATCH` · `DELETE /api/admin/puntos/:id` | Admin | Sedes y talleres. |
| `GET /api/admin/pedidos` · `PATCH /api/admin/pedidos/:id` | Admin | Ver pedidos y cambiar su estado. |

## Cómo quedó hecho (diferencias con el plan)

- La tienda carga `GET /api/catalogo` antes de mostrarse (`src/data/cargar.js`) y
  cambia en su lugar las listas de `productos.js` y `tienda.js`, así los ~30
  archivos que las importan no cambiaron. Si el servidor no responde en 3
  segundos, se queda con los datos del código.
- Los cambios del panel se ven en la tienda **al recargarla** (no al instante).
- Login de clientes de muestra: **quitado** (barra vieja y encabezado K).
- Fase 5 a medias: hay Exportar CSV y panel adaptado a celular; falta una
  prueba completa en celular y la guía para publicar.

## Fases

| Fase | Qué se hace | Estado |
|---|---|---|
| **0. Base de datos** | `server/db/esquema.sql`, migración de los datos de hoy, script de administradores, `.env.example`, instrucciones en `server/README.md`. | **Hecha** (2026-12-18) |
| **1. La tienda lee del servidor** | Express con `GET /api/catalogo`; `src/data/api.js` y `DatosProvider` con `useDatos()` que devuelven los datos **con la misma forma de hoy**; cambiar los ~30 archivos que importan `productos.js`; esqueletos de carga; si el servidor no responde, se usa la copia local. "Agotado" en la tienda (no se puede agregar al carrito). Se quita el login de clientes de muestra. | **Hecha** (2026-12-18) |
| **2. Entrar y manejar productos** | Login, sesiones, rutas protegidas, panel con carga diferida, resumen, tabla de productos (precio y disponible editables ahí mismo, lote, deshacer) y formulario con foto y vista previa. | **Hecha** (2026-12-18) |
| **3. Tienda, mapa y categorías** | `/admin/tienda`, `/admin/puntos`, `/admin/categorias`. Al terminar no queda ningún "PENDIENTE" en el código. | **Hecha** (2026-12-18) |
| **4. Pedidos** | El carrito pide nombre y celular, guarda el pedido y agrega "Pedido #N" al WhatsApp. Tablero de pedidos en el panel. | **Hecha** (2026-12-18) |
| **5. Pulir** | Exportar CSV, mensajes de error claros, panel en celular, prueba completa y guía para publicar cuando se decida dónde. | Pendiente |

Después de cada fase: `npm run build` y `npm run lint` sin errores, prueba en
el navegador y un resumen corto de qué cambió, qué se probó y qué falta.
