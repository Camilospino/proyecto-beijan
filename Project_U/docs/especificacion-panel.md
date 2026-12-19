# Especificación visual del panel de administrador

Sale del prompt armado a partir de los 8 diseños del lienzo, **adaptado a las
decisiones del plan** ([plan-panel-admin.md](plan-panel-admin.md)): backend
propio en vez de Supabase, "disponible / agotado" en vez de unidades, y
pedidos incluidos.

Todo el texto de la interfaz va en español de Colombia, con tuteo.

## Estructura

- Todas las rutas `/admin/*` se cargan con `React.lazy` en un paquete aparte.
- Las rutas `/admin` no muestran CustomNavbar, Footer, CartPanel ni WhatsAppButton.
- `src/admin/AuthProvider.jsx` guarda la sesión (`GET /api/admin/yo`) y el nombre del admin.
- `<RutaAdmin>`: sin sesión, redirige a `/admin/entrar` y recuerda a qué ruta se quería entrar.
- Rutas: `/admin/entrar`, `/admin`, `/admin/productos`, `/admin/productos/nuevo`,
  `/admin/productos/:id`, `/admin/categorias`, `/admin/tienda`, `/admin/puntos`, `/admin/pedidos`.
- Componentes en `src/admin/` (Layout, Sidebar, Topbar, Toast, BarraGuardar,
  Switch, Chip, CampoTexto…). Estilos en `src/styles/admin.css`, dentro de `.adm`,
  con los colores K.

## Base visual (igual en todas las páginas)

- Fondo #07080B. Tarjetas #0E1016 con borde #1F2330 y radio 22px.
- Inputs de 46px: fondo #0B0D12, borde 1.5px #2B3040, radio 12px. Con foco: borde #FF5A4E y halo de 4px rgba(230,51,41,.15). Con error: borde #E63329 y el mensaje debajo en #FF8A80, con `role="alert"`.
- Botones de 44px y radio 12px. Principal: rojo #E63329 con sombra roja. Secundario: fondo #0E1016 con borde #2B3040. Peligro: texto #FF8A80, borde #3A2226, fondo #160c0d.
- Chips de 36px en píldora; activos en rojo. Variante suave: fondo #1A0D0E, borde #3A2226, texto #FFB4AE.
- Controles segmentados: grupo #0B0D12 con botones de 36px; el activo en #2B3040.
- Interruptor: `role="switch"`, 46×26. Activo en verde #22C55E, o en rojo en los de oferta, NUEVO y destacado. La bolita blanca se desliza con `transform .3s cubic-bezier(.3,1.4,.5,1)`. Área de clic de al menos 44px.
- Casillas propias de 20px que se llenan de rojo con un check.
- Pastillas de 24px: ámbar (PENDIENTE) #21190a / #FBBF24; verde #0f1f15 / #4ADE80; roja #1A0D0E / #FF8A80; gris #14171F / #A1A1AA; azul #0c1a2b / #7CC4FF.
- Toast: píldora clara #F4F4F5 con texto oscuro, abajo al centro del área de contenido, con círculo verde con check, el mensaje y, cuando aplica, un botón negro "Deshacer". Entra con translateY(24px) y scale(.96); se va a los 3,6 s. Si hay una barra inferior, sube por encima.
- Barra "Cambios sin guardar": fija abajo al centro, fondo #14171F, radio 18px, punto ámbar, texto y botones "Descartar" y "Guardar cambios" (rojo, con indicador de carga). Sube con rebote solo cuando hay cambios. Si hay cambios sin guardar y se intenta salir, se avisa.
- Al cambiar de página, el contenido entra escalonado (translateY(12px) y opacidad, 50 ms entre elementos).
- Con `prefers-reduced-motion: reduce` se apagan las animaciones.
- Accesibilidad: foco visible (outline 2px #FF5A4E), `aria-label` en botones de solo ícono, `aria-pressed` / `aria-checked` donde corresponda, errores asociados a su campo.

## Layout

- **Barra lateral** fija de 256px, fondo #0A0B0F, borde a la derecha:
  - Logo `/image/beijian2.0.png` y "Beijian Parts"; etiqueta "PANEL" en mono.
  - Menú con ícono, texto y contador: Resumen · Productos (cantidad) · Categorías (7) · Datos de la tienda (pastilla ámbar con los datos pendientes) · Sedes y talleres (cantidad) · Pedidos (pastilla roja con los nuevos; mientras no exista la fase 4, pastilla azul "PRONTO").
  - Ítem activo: fondo #1A0D0E, línea roja de 2px a la izquierda, ícono en rojo.
  - Abajo: tarjeta "● Todo guardado / Los cambios se ven en la tienda al momento" ("Guardando…" mientras guarda). Debajo, avatar con iniciales, nombre del admin, "Administrador" y botón para cerrar sesión.
- **Barra superior** fija de 78px, translúcida con desenfoque: a la izquierda la ruta en mono ("PANEL / PRODUCTOS") y el título en Archivo 900 de 26px; a la derecha la acción principal de la página y "Ver tienda ↗" (abre `/` en otra pestaña).
- En pantallas de menos de 900px la barra lateral se vuelve un menú que se abre con un botón, y las dos columnas pasan a una.

## /admin/entrar

- Pantalla completa: fondo radial, cuadrícula de 64px y la palabra "ADMIN" gigante (380px) solo con contorno en rojo tenue, detrás del formulario.
- Arriba: logo, "Beijian Parts", pastilla "PANEL" y "← Volver a la tienda".
- Tarjeta de vidrio de 440px: candado, "PANEL DE ADMINISTRACIÓN" en mono, título "ENTRA AL PANEL" ("PANEL" en rojo), texto "Maneja el catálogo, los precios y los datos de la tienda.", campo Correo (`autocomplete="username"`), campo Contraseña con botón de ojo y "¿Olvidaste tu contraseña?" a la derecha de su etiqueta, botón "Entrar" de 54px ("Entrando…" con indicador mientras envía).
- Nota abajo: "Aquí no hay registro. Las cuentas de administrador se crean a mano."
- Errores: "Escribe tu correo", "Ese correo no parece válido", "Escribe tu contraseña" y el formulario tiembla. Credenciales malas: "Correo o contraseña incorrectos". Demasiados intentos: "Demasiados intentos. Espera unos minutos."
- **¿Olvidaste tu contraseña?** (cambia respecto al prompt original, no hay correo): muestra "Pídele al otro administrador que te la cambie, o córrelo en el servidor: npm run admin:clave".
- Al entrar, va a `/admin` o a la ruta que se había pedido.

## /admin (Resumen)

- Encabezado: "RESUMEN" en mono rojo y "HOLA, <NOMBRE>" en Archivo 900 de 44px con el nombre en rojo; debajo "Así está la tienda ahora mismo." A la derecha: "Cambiar WhatsApp" y "+ Nuevo repuesto".
- 4 tarjetas clicables:
  - Repuestos visibles: número grande y "N ocultos · N en total". Lleva a productos.
  - Ofertas activas: número en rojo y las marcas de esos repuestos. Lleva a productos filtrando por oferta.
  - **Agotados**: el número (en rojo si es mayor que 0) y "N disponibles". Lleva a productos filtrando por agotados.
  - **Pedidos nuevos** (cuando exista la fase 4; antes, Destacados).
- "Por completar" (pastilla ámbar con el número): filas clicables con ícono ámbar "!" o verde ✓ con texto tachado si ya está resuelto: WhatsApp (sin número el botón está apagado), Correo, Teléfono, Dirección, Sedes y talleres (N de ejemplo: nombre con "(ejemplo)" o sin dirección). Cada fila lleva a donde se arregla.
- "Repuestos por categoría": barras horizontales en degradado de #9a1a13 a #FF5A4E que crecen al cargar, con la cantidad de visibles.
- Precios: el más barato, el promedio (redondeado a centenas) y el más caro, con el nombre del repuesto.
- Últimos 5 pedidos (fase 4).

## /admin/productos

- Herramientas: buscador (nombre, marca, motos y modelos) con lupa; segmentado **Todos · Visibles · Ocultos · En oferta · Agotados** con cantidades; chips de categoría con cantidad. Los filtros se guardan en la URL.
- Tabla en una tarjeta: casilla | repuesto | categoría | precio | **disponible** | visible | "Editar".
  - Repuesto: miniatura de 54px sobre placa #F2F3F5 (foto con `mix-blend-mode: multiply`), nombre y pastilla "−13%" (roja) o "NUEVO"; debajo "Marca · motos". Clic abre el formulario.
  - Precio: celda editable con prefijo "$", solo dígitos, se guarda al salir de la casilla si cambió. ✓ verde que se desvanece y toast "Precio de X → $ 160.000" con Deshacer. Precio anterior tachado debajo si hay.
  - **Disponible**: interruptor verde; apagado dice "Agotado" en rojo. Guarda al instante y avisa "X quedó agotado" / "X está disponible otra vez", con Deshacer.
  - Visible: interruptor que guarda al instante y avisa "Ocultaste X" / "X ya se ve en la tienda", con Deshacer. Filas ocultas al 50% de opacidad.
  - Seleccionar varios muestra una barra flotante: "N seleccionados" con Mostrar, Ocultar, Destacar, **Agotar** y ✕. La casilla de la cabecera selecciona todas las filas filtradas.
  - Sin resultados: "Nada por aquí", "Ningún repuesto coincide con la búsqueda o el filtro." y "Quitar filtros".
  - Pie: "N de N repuestos · N ocultos" y "El precio se guarda al salir de la casilla."
- Actualización optimista; si el servidor falla, se revierte y avisa "No se pudo guardar. Revisa tu conexión."
- Acción de la barra superior: "+ Nuevo repuesto". Botón "Exportar CSV" (fase 5).

## /admin/productos/nuevo y /admin/productos/:id

Dos columnas: formulario (fluido) y vista previa fija a la derecha (360px).

1. **Foto**: zona de 240×240 con borde punteado "Arrastra una foto o haz clic para elegirla" (también se puede soltar). Con foto, se ve sobre placa #F2F3F5 con cuadrícula de tercios. Barra "Acercar" de 100% a 160%. Botones "Cambiar foto" y "Quitar foto". Al guardar: recorte cuadrado centrado según el zoom, máximo 1000px, WebP calidad 0.85 con canvas, y se sube a `POST /api/admin/productos/:id/foto`; el servidor borra la foto anterior si era subida (las de `public/` no se tocan). Ayuda: "Usa una foto con fondo blanco: en la tienda el fondo se funde con la tarjeta." En un repuesto nuevo es obligatoria: "Sube una foto del repuesto".
2. **Datos**: Nombre (obligatorio); Descripción con contador N/240; Categoría en chips de opción única (`role="radiogroup"`); Marca del repuesto y Posición en dos columnas.
3. **Precio y oferta**: Precio (obligatorio, > 0) y "Precio antes de la oferta", con prefijo $. Con oferta: en verde "El cliente ve −N% de descuento". Si el anterior es ≤ al actual: "Debe ser mayor que el precio actual". Interruptor "En oferta": al activarlo propone precio anterior = precio × 1,15 redondeado hacia arriba al millar y pone la etiqueta 'oferta'; al desactivarlo borra el precio anterior. Interruptor "Etiqueta NUEVO" (si está en oferta, se muestra la de oferta). Interruptor "Destacado": "Sale primero en el catálogo y en la portada."
4. **Le sirve a** (pastilla "N marcas · N modelos"): chips de marca (las de `MODELOS_POR_MARCA` más las que ya existan en productos); por cada marca elegida que esté en `MODELOS_POR_MARCA`, un bloque "MODELOS <MARCA>" con chips suaves; los modelos que no estén en `motos.js` salen en "Otros modelos (escritos a mano)", donde se pueden quitar; campo "¿Otro modelo?" con Agregar. Cilindraje (texto), Transmisión (Manual, Automática, No aplica) y Lado (Izquierdo, Derecho, Ambos, No aplica) en segmentados.
5. **Disponibilidad y visibilidad**: interruptor "Disponible" / "Agotado" ("Agotado: se ve en la tienda pero no se puede agregar al carrito") e interruptor "Visible en la tienda" / "Oculto".
6. **Borrar repuesto** (solo al editar): tarjeta con borde rojo tenue que sugiere ocultarlo en vez de borrarlo. Confirmación en modal `role="alertdialog"`: "¿Borrar 'X'? Se borra de la tienda y de la base de datos, con su foto. No se puede deshacer." con Cancelar y "Sí, borrar".

- **Vista previa** ("VISTA PREVIA · ASÍ SE VE EN LA TIENDA"): el MISMO `ProductCard` del catálogo K en vivo (foto con zoom, etiqueta "−N% OFERTA" o "NUEVO", "CATEGORÍA · MARCA", nombre, "✓ Para Yamaha · Honda", precios). Si está oculto, velo "OCULTO"; si está agotado, la tarjeta muestra "Agotado". Debajo, tarjeta con el estado (Visible, Oculto o Agotado) y la dirección `/producto/<id>` ("Se crea al guardar" si es nuevo).
- **Barra inferior**: "Cambios sin guardar" o "Repuesto nuevo sin guardar", con "Descartar" y "Guardar cambios" / "Crear repuesto". Con errores: tiembla, marca los campos y avisa "Revisa los campos marcados en rojo". Al crear: va a `/admin/productos/<id>` con el aviso "Creaste X". Al guardar: "Guardado · ya se ve en la tienda".
- Barra superior: título = nombre del repuesto (o "Nuevo repuesto") y botón "← Volver a productos".

## /admin/categorias

- Tabla: orden (número grande en #2B3040), nombre editable (se guarda al salir, con ✓), cantidad de repuestos y botones ↑ / ↓. Al reordenar: toast "X quedó en el puesto N".
- No se crean ni se borran categorías (su id va en las URL).
- Al lado: "VISTA PREVIA · BARRA DEL CATÁLOGO" con las píldoras "Todos" y cada categoría en el orden actual.

## /admin/tienda

Dos columnas: formulario y vista previa fija.

1. **WhatsApp**: prefijo fijo "🇨🇴 +57" y el número. Quitando lo que no sea dígito debe cumplir `/^3\d{9}$/`; si no: "Un celular de Colombia tiene 10 dígitos y empieza por 3". Válido: "✓ Los clientes escribirán a wa.me/57XXXXXXXXXX". Se guarda como 57XXXXXXXXXX. Vacío: "Mientras esté vacío, el botón flotante y el 'Pedir por WhatsApp' del carrito quedan apagados."
2. **Tienda y contacto**: nombre, eslogan, correo (validado), teléfono y dirección de la tienda principal. Los vacíos llevan la pastilla PENDIENTE junto a su etiqueta.
3. **Horario**: filas con días (texto), abre y cierra (`type="time"`) y ✕; botón "+ Agregar horario".
4. **Redes sociales**: Facebook, Instagram y YouTube (`type="url"`).

- Vista previa ("VISTA PREVIA · CONTACTO DEL PIE DE PÁGINA"): el bloque del footer K en vivo; lo que falte sale como marcador ámbar [DIRECCIÓN DE LA TIENDA], [CORREO], [TELÉFONO]; horario formateado "Lun a Vie: 8:00 a. m. – 6:00 p. m."; botón de WhatsApp verde #25D366 "Escribir por WhatsApp" si es válido, o gris "WhatsApp apagado (falta el número)".
- La misma barra de cambios sin guardar. Al guardar, recarga `useDatos()` para que la tienda vea el cambio sin recargar.

## /admin/puntos

Dos columnas: lista (340px) y mapa con formulario.

- **Lista**: segmentado Todos, Tiendas, Talleres con cantidades. Tarjetas con ícono (tienda en rojo, taller en azul #1D7FE0), nombre, pastillas "EJEMPLO" u "OCULTO" y "Tipo · ciudad · especialidades". La seleccionada con borde rojo.
- **Mapa**: Leaflet con teselas de OpenStreetMap (atribución visible), 380px de alto, radio 22px, centrado en los puntos. Marcadores en gota: rojos (tiendas) y azules (talleres); el seleccionado más grande con un anillo que late. Clic en el mapa mueve el punto seleccionado con animación de caída y rebote; clic en un marcador lo selecciona. Leyenda Tienda/Taller arriba a la izquierda y "Haz clic en el mapa para mover el punto" abajo a la derecha.
- **Formulario** ("Editar punto" / "Punto nuevo"): interruptor "Visible en el mapa"; nombre; tipo (Tienda, Taller aliado); ciudad; dirección (PENDIENTE si vacía); línea en mono "LAT 4.60971 · LNG -74.08175"; especialidades en chips que se quitan, con campo "Agregar…"; botones "Borrar punto" (con confirmación), "Descartar" y "Guardar punto".
- Acción de la barra superior: "+ Agregar punto" (crea uno en el centro del mapa y lo selecciona).

## /admin/pedidos

- Tablero de 4 columnas: Nuevos (rojo), Confirmados (ámbar), Entregados (verde), Cancelados (gris), con cantidades.
- Tarjeta: "#0004", fecha relativa, líneas (miniatura, nombre, "2 × $ 42.000"), total, nombre del cliente.
- Botones según estado: Nuevo → Confirmar / Cancelar. Confirmado → Entregado / Cancelar. Cancelado → Reabrir.
- "Escribir al cliente" abre `wa.me/<cliente_telefono>` con un mensaje que menciona el número de pedido.
- Columnas vacías: "Sin pedidos" en recuadro punteado.
- **En el carrito**: antes de enviar a WhatsApp pide nombre y celular (el celular opcional, explicando que es para avisarle del pedido). Guarda el pedido (`POST /api/pedidos`) y agrega "Pedido #N" al mensaje. Si el servidor no responde, el WhatsApp se envía igual, sin número de pedido.

## Datos que hay que corregir

- Unificar los modelos de los productos con `motos.js`: propuesta en
  [equivalencias-modelos.md](equivalencias-modelos.md). **No aplicar sin que el dueño la confirme.**
- Agregar a `motos.js` las marcas BMW, Benelli, TVS, Hero y Victory, sin modelos inventados.
- No inventar datos: lo que falta queda vacío y marcado como PENDIENTE.
