# Beijian Parts

Tienda de repuestos para moto hecha con React, Vite y Bootstrap 5.

## Cómo correrla

```bash
npm install
npm run dev
```

## Dónde se cambia cada cosa

| Qué | Archivo |
| --- | --- |
| Productos, precios, fotos, etiquetas "Nuevo" y "Oferta" | `src/data/productos.js` |
| WhatsApp, correo, teléfono, dirección, horario, redes | `src/config/tienda.js` |
| Tiendas y talleres del mapa | `src/config/tienda.js` (`PUNTOS`) |
| Colores y tipografía | `src/styles/tema.css` |
| Páginas y rutas | `src/App.jsx` |

Las fotos de los productos van en `public/` y se escriben con `/` al inicio, por ejemplo `/tire/tire.webp`.

## Pendiente

- Poner el número de WhatsApp, los datos de contacto y las tiendas y talleres reales en `src/config/tienda.js` (están marcados con "PENDIENTE").
- Revisar los precios de `src/data/productos.js`: son valores de referencia.
- El boletín es de demostración: no guarda datos. El panel de administrador y el servidor se explican en `server/README.md`.
