# Servidor de Beijian Parts

Base de datos (PostgreSQL) y API de la tienda y del panel de administrador.

## Usarlo todos los días

Se necesitan dos terminales abiertas:

```bash
# Terminal 1: el servidor (API) en el puerto 3001
cd ~/proyectos/proyecto-beijan/Project_U/server && npm run dev

# Terminal 2: la página en el puerto 5173
cd ~/proyectos/proyecto-beijan/Project_U && npm run dev
```

- Tienda: http://localhost:5173/
- Panel: http://localhost:5173/admin/entrar

Si el servidor está apagado, la tienda funciona igual con los datos escritos en
el código, pero el panel no puede entrar.

## Primera vez

Todo se corre en la terminal. Necesitas PostgreSQL 15 o más nuevo y Node 22 o más nuevo.

**1. Encender PostgreSQL** (ya está instalado en este computador, versión 17):

```bash
sudo systemctl enable --now postgresql
```

**2. Crear el usuario y la base.** Cambia `una-clave-larga` por una contraseña tuya:

```bash
sudo -u postgres psql -c "create role beijian login password 'una-clave-larga';" \
                      -c "create database beijian owner beijian;"
```

**3. Configurar la conexión.** Desde la carpeta `server/`:

```bash
cp .env.example .env
```

Abre `server/.env` y pon la misma contraseña del paso 2 en `DATABASE_URL`.
Ese archivo no se sube a GitHub.

**4. Instalar, crear las tablas y pasar los datos de hoy:**

```bash
npm install
npm run db:esquema
npm run db:migrar
```

**5. Crear los dos administradores** (se corre una vez por cada uno):

```bash
npm run admin:crear
```

## Comandos

| Comando | Qué hace |
|---|---|
| `npm run dev` | Enciende el servidor y lo reinicia solo cuando cambias un archivo. |
| `npm start` | Enciende el servidor (sin reinicio automático). |
| `npm run db:esquema` | Crea las tablas que falten. No borra nada; se puede correr cuando quieras. |
| `npm run db:migrar` | Pasa a la base los productos, las categorías, los datos de la tienda y los puntos del mapa que están en el código. Lo que ya existe no se toca. |
| `npm run db:migrar -- --sobrescribir` | Igual, pero vuelve a escribir productos y categorías con los datos del código (**borra los cambios hechos desde el panel**). |
| `npm run admin:crear` | Crea un administrador. Pide correo, nombre y contraseña (mínimo 9 caracteres). |
| `npm run admin:clave` | Cambia la contraseña de un administrador y cierra sus sesiones. Sirve cuando alguien la olvida. |
| `npm run admin:crear -- --lista` | Muestra los administradores. |

## Qué hay en la base

| Tabla | Para qué |
|---|---|
| `categorias` | Las 7 categorías y su orden. |
| `productos` | El catálogo. `disponible = false` es "Agotado"; `visible = false` es oculto en la tienda. |
| `tienda` | Una sola fila: WhatsApp, correo, teléfono, dirección, horario y redes. |
| `puntos` | Sedes de la tienda y talleres aliados del mapa. |
| `admins` | Los administradores. La contraseña se guarda cifrada con scrypt. |
| `sesiones` | Sesiones abiertas del panel (solo el hash del token). |
| `pedidos` | Pedidos que llegan desde el carrito, con su estado. |

Las fotos de los productos de hoy siguen en `public/`; la base guarda su ruta.
Las que se suban desde el panel quedarán en `server/uploads/` (no se sube a GitHub).

## Respaldo

```bash
pg_dump -h localhost -U beijian beijian > respaldo-$(date +%F).sql
```
