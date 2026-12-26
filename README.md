# Beijian Parts

Tienda en línea de **repuestos para moto**. El cliente busca el repuesto, ve si le sirve a su moto y hace el pedido por **WhatsApp**. Los dueños manejan el catálogo, los datos de la tienda y los pedidos desde un **panel de administrador**.

## Qué hace

**Para el cliente (la tienda)**

- **Catálogo** por categorías: motor, lubricantes, frenos, filtros, eléctrico y baterías, iluminación y llantas. Tiene buscador y filtros.
- **"Mi moto":** el cliente elige su marca y modelo una sola vez. Desde ahí, en toda la tienda, cada repuesto dice si le sirve ("Le sirve a tu Pulsar 200").
- **Ficha de producto** con fotos, precio, compatibilidad y vista rápida desde el catálogo.
- **Carrito y pedido por WhatsApp:** el carrito arma el mensaje con los productos y el total, lo abre en WhatsApp y guarda el pedido para que lo vea el panel.
- **Mapa** con las sedes de la tienda y los talleres aliados.
- Los productos sin existencias aparecen como **"Agotado"**.

**Para los dueños (el panel, en `/admin`)**

- Resumen: repuestos visibles, ofertas activas, agotados, pedidos nuevos y lo que falta por completar.
- Productos: crear, editar, subir la foto, ocultar o marcar como agotado.
- Categorías y su orden.
- Datos de la tienda: WhatsApp, correo, teléfono, dirección, horario y redes.
- Puntos del mapa: sedes y talleres.
- Pedidos que llegan desde el carrito, con su estado.

Hay dos administradores. Entran con correo y contraseña.

## Con qué está hecho

| Parte | Tecnología |
| --- | --- |
| Página (tienda y panel) | React 19, Vite, React Router, Bootstrap 5, Leaflet (mapa) |
| Servidor (API) | Node.js 22 y Express 5 |
| Base de datos | PostgreSQL |

La tienda pide el catálogo al servidor. Si el servidor está apagado, sigue funcionando con los datos escritos en el código (`src/data/productos.js`), pero el panel no funciona.

## Cómo correrlo

Necesitas Node 22 o más nuevo y PostgreSQL 15 o más nuevo. Para preparar la base de datos la primera vez, sigue [`Project_U/server/README.md`](Project_U/server/README.md).

Después se usan dos terminales:

```bash
# Terminal 1: el servidor (puerto 3001)
cd Project_U/server
npm install
npm run dev

# Terminal 2: la página (puerto 5173)
cd Project_U
npm install
npm run dev
```

- Tienda: http://localhost:5173/
- Panel: http://localhost:5173/admin/entrar

## Cómo está organizado

```
Project_U/
├── src/
│   ├── pages/          Páginas de la tienda (inicio, catálogo, ficha, nosotros…)
│   ├── components/     Piezas de la tienda (carrito, encabezado, catálogo, "Mi moto"…)
│   ├── admin/          El panel de administrador
│   ├── data/           Catálogo de respaldo y lógica de "Mi moto"
│   ├── config/         Datos de la tienda de respaldo (WhatsApp, contacto, puntos)
│   └── styles/         Estilos
├── public/             Fotos de los productos
├── server/
│   ├── app.mjs         Arranque del servidor
│   ├── rutas/          API pública (catálogo, pedidos) y API del panel
│   ├── lib/            Conexión a la base, sesiones y contraseñas
│   ├── db/             Esquema de la base de datos
│   └── scripts/        Crear tablas, pasar datos y crear administradores
└── docs/               Especificación y plan del panel, equivalencias de modelos
```

## Pendiente

- Poner los datos reales de la tienda: el número de WhatsApp, el contacto, las sedes y los talleres.
- Revisar los precios, que hoy son de referencia.
- Confirmar qué repuestos le sirven a qué modelos (`docs/equivalencias-modelos.md`).
- Probar la tienda y el panel en el celular.
- Elegir dónde publicarla (hosting).
