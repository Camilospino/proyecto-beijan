// Convierte las filas de la base a la forma que usa la página (la misma de
// src/data/productos.js y src/config/tienda.js), y valida lo que llega.

export class ErrorDatos extends Error {
  constructor(mensaje, campo, estado = 400) {
    super(mensaje);
    this.campo = campo;
    this.estado = estado;
  }
}

// Id numérico de la ruta (/productos/:id). Si no es un número válido, se
// responde "no existe" en vez de mandarlo a la base (antes daba un 500).
export function idDe(req) {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id < 1) throw new ErrorDatos('Eso no existe', null, 404);
  return id;
}

// ---------------------------------------------------------------- Productos

export const COLUMNAS_PRODUCTO = `id, nombre, descripcion, precio, precio_antes, categoria_id, marca, marca_moto,
  modelo, cilindraje, transmision, posicion, lado, etiqueta, destacado, imagen, disponible, visible,
  creado, actualizado`;

export const aProducto = (f) => ({
  id: Number(f.id),
  nombre: f.nombre,
  descripcion: f.descripcion,
  precio: f.precio,
  precioAntes: f.precio_antes,
  categoria: f.categoria_id,
  marca: f.marca,
  marcaMoto: f.marca_moto,
  modelo: f.modelo,
  cilindraje: f.cilindraje,
  transmision: f.transmision,
  posicion: f.posicion,
  lado: f.lado,
  etiqueta: f.etiqueta,
  destacado: f.destacado,
  imagen: f.imagen,
  disponible: f.disponible,
  visible: f.visible,
  actualizado: f.actualizado,
});

const texto = (v, campo, { max = 200, obligatorio = false } = {}) => {
  if (v === undefined || v === null) v = '';
  if (typeof v !== 'string') throw new ErrorDatos('Debe ser texto', campo);
  v = v.trim();
  if (obligatorio && !v) throw new ErrorDatos('Este campo es obligatorio', campo);
  if (v.length > max) throw new ErrorDatos(`Máximo ${max} caracteres`, campo);
  return v;
};

const entero = (v, campo, { min = 0, max = 1_000_000_000, nulo = false } = {}) => {
  if ((v === null || v === '' || v === undefined) && nulo) return null;
  const n = Number(v);
  if (!Number.isInteger(n) || n < min || n > max) throw new ErrorDatos('Número no válido', campo);
  return n;
};

const lista = (v, campo, { max = 40 } = {}) => {
  if (v === undefined || v === null) return [];
  if (!Array.isArray(v) || v.length > max) throw new ErrorDatos('Lista no válida', campo);
  return [...new Set(v.map((x) => texto(x, campo, { max: 60 })).filter(Boolean))];
};

const unoDe = (v, campo, opciones) => {
  if (!opciones.includes(v)) throw new ErrorDatos('Opción no válida', campo);
  return v;
};

const booleano = (v, campo) => {
  if (typeof v !== 'boolean') throw new ErrorDatos('Debe ser sí o no', campo);
  return v;
};

// Campos que se pueden escribir, con su columna y cómo se validan.
const CAMPOS_PRODUCTO = {
  nombre: ['nombre', (v) => texto(v, 'nombre', { max: 120, obligatorio: true })],
  descripcion: ['descripcion', (v) => texto(v, 'descripcion', { max: 240 })],
  precio: ['precio', (v) => entero(v, 'precio', { min: 1 })],
  precioAntes: ['precio_antes', (v) => entero(v, 'precioAntes', { min: 1, nulo: true })],
  categoria: ['categoria_id', (v) => texto(v, 'categoria', { max: 40, obligatorio: true })],
  marca: ['marca', (v) => texto(v, 'marca', { max: 60 })],
  marcaMoto: ['marca_moto', (v) => lista(v, 'marcaMoto')],
  modelo: ['modelo', (v) => lista(v, 'modelo', { max: 80 })],
  cilindraje: ['cilindraje', (v) => texto(v, 'cilindraje', { max: 40 })],
  transmision: ['transmision', (v) => unoDe(v, 'transmision', ['Manual', 'Automática', 'No aplica'])],
  posicion: ['posicion', (v) => texto(v, 'posicion', { max: 60 })],
  lado: ['lado', (v) => unoDe(v, 'lado', ['Izquierdo', 'Derecho', 'Ambos', 'No aplica'])],
  etiqueta: ['etiqueta', (v) => (v === null || v === '' ? null : unoDe(v, 'etiqueta', ['nuevo', 'oferta']))],
  destacado: ['destacado', (v) => booleano(v, 'destacado')],
  disponible: ['disponible', (v) => booleano(v, 'disponible')],
  visible: ['visible', (v) => booleano(v, 'visible')],
};

// Devuelve [{columna, valor}] solo con los campos que vinieron.
export function validarProducto(cuerpo, { nuevo = false } = {}) {
  if (!cuerpo || typeof cuerpo !== 'object') throw new ErrorDatos('Faltan los datos', null);
  const cambios = [];
  for (const [campo, [columna, validar]] of Object.entries(CAMPOS_PRODUCTO)) {
    if (campo in cuerpo) cambios.push({ campo, columna, valor: validar(cuerpo[campo]) });
  }
  if (nuevo) {
    for (const obligatorio of ['nombre', 'precio', 'categoria']) {
      if (!cambios.some((c) => c.campo === obligatorio)) throw new ErrorDatos('Este campo es obligatorio', obligatorio);
    }
  }
  if (cambios.length === 0) throw new ErrorDatos('No llegó ningún cambio', null);
  return cambios;
}

// ------------------------------------------------------------------- Tienda

const HORA = /^([01]\d|2[0-3]):[0-5]\d$/;
const CORREO = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export const aTienda = (f) => ({
  nombre: f.nombre,
  eslogan: f.eslogan,
  whatsapp: f.whatsapp,
  correo: f.correo,
  telefono: f.telefono,
  direccion: f.direccion,
  horario: f.horario,
  redes: { facebook: f.facebook, instagram: f.instagram, youtube: f.youtube },
  aviso: { texto: f.aviso ?? '', visible: Boolean(f.aviso_visible) },
  actualizado: f.actualizado,
});

const url = (v, campo) => {
  v = texto(v, campo, { max: 300 });
  if (v && !/^https?:\/\/\S+$/i.test(v)) throw new ErrorDatos('Debe empezar por https://', campo);
  return v;
};

export function validarTienda(c) {
  if (!c || typeof c !== 'object') throw new ErrorDatos('Faltan los datos', null);
  const whatsapp = texto(c.whatsapp, 'whatsapp', { max: 20 }).replace(/\D/g, '');
  if (whatsapp && !/^573\d{9}$/.test(whatsapp)) {
    throw new ErrorDatos('Un celular de Colombia tiene 10 dígitos y empieza por 3', 'whatsapp');
  }
  const correo = texto(c.correo, 'correo', { max: 120 });
  if (correo && !CORREO.test(correo)) throw new ErrorDatos('Ese correo no parece válido', 'correo');
  if (!Array.isArray(c.horario) || c.horario.length > 10) throw new ErrorDatos('Horario no válido', 'horario');
  const horario = c.horario.map((h, i) => {
    const dias = texto(h?.dias, `horario.${i}.dias`, { max: 40, obligatorio: true });
    if (!HORA.test(h?.abre ?? '')) throw new ErrorDatos('Hora no válida', `horario.${i}.abre`);
    if (!HORA.test(h?.cierra ?? '')) throw new ErrorDatos('Hora no válida', `horario.${i}.cierra`);
    if (h.cierra <= h.abre) throw new ErrorDatos('Debe cerrar después de abrir', `horario.${i}.cierra`);
    return { dias, abre: h.abre, cierra: h.cierra };
  });
  return {
    nombre: texto(c.nombre, 'nombre', { max: 80, obligatorio: true }),
    eslogan: texto(c.eslogan, 'eslogan', { max: 120 }),
    whatsapp,
    correo,
    telefono: texto(c.telefono, 'telefono', { max: 40 }),
    direccion: texto(c.direccion, 'direccion', { max: 160 }),
    horario,
    facebook: url(c.redes?.facebook, 'facebook'),
    instagram: url(c.redes?.instagram, 'instagram'),
    youtube: url(c.redes?.youtube, 'youtube'),
    ...validarAviso(c.aviso),
  };
}

function validarAviso(a) {
  const aviso = texto(a?.texto, 'aviso', { max: 140 });
  const avisoVisible = Boolean(a?.visible);
  if (avisoVisible && !aviso) throw new ErrorDatos('Escribe el aviso o apágalo', 'aviso');
  return { aviso, avisoVisible };
}

// ------------------------------------------------------------------- Puntos

export const aPunto = (f) => ({
  id: Number(f.id),
  nombre: f.nombre,
  tipo: f.tipo,
  ciudad: f.ciudad,
  direccion: f.direccion,
  coords: [f.lat, f.lng],
  especialidades: f.especialidades,
  visible: f.visible,
  orden: f.orden,
});

export function validarPunto(c) {
  if (!c || typeof c !== 'object') throw new ErrorDatos('Faltan los datos', null);
  const [lat, lng] = Array.isArray(c.coords) ? c.coords.map(Number) : [];
  if (!(lat >= -90 && lat <= 90) || !(lng >= -180 && lng <= 180)) throw new ErrorDatos('Ubicación no válida', 'coords');
  return {
    nombre: texto(c.nombre, 'nombre', { max: 80, obligatorio: true }),
    tipo: unoDe(c.tipo, 'tipo', ['tienda', 'taller']),
    ciudad: texto(c.ciudad, 'ciudad', { max: 60 }),
    direccion: texto(c.direccion, 'direccion', { max: 160 }),
    lat,
    lng,
    especialidades: lista(c.especialidades, 'especialidades', { max: 12 }),
    visible: c.visible === undefined ? true : booleano(c.visible, 'visible'),
  };
}

// ------------------------------------------------------------------ Pedidos

export const aPedido = (f) => ({
  id: Number(f.id),
  creado: f.creado,
  lineas: f.lineas,
  total: f.total,
  estado: f.estado,
  clienteNombre: f.cliente_nombre,
  clienteTelefono: f.cliente_telefono,
  nota: f.nota,
});

export function validarPedidoCliente(c) {
  if (!c || typeof c !== 'object' || !Array.isArray(c.lineas)) throw new ErrorDatos('Pedido no válido', 'lineas');
  if (c.lineas.length === 0 || c.lineas.length > 50) throw new ErrorDatos('El pedido está vacío', 'lineas');
  // El mismo repuesto repetido en varias líneas se junta en una sola.
  const porId = new Map();
  c.lineas.forEach((l, i) => {
    const id = entero(l?.id, `lineas.${i}.id`, { min: 1 });
    const cantidad = entero(l?.cantidad, `lineas.${i}.cantidad`, { min: 1, max: 99 });
    porId.set(id, (porId.get(id) ?? 0) + cantidad);
  });
  if ([...porId.values()].some((n) => n > 99)) throw new ErrorDatos('Máximo 99 unidades por repuesto', 'lineas');
  const lineas = [...porId].map(([id, cantidad]) => ({ id, cantidad }));
  const telefono = texto(c.clienteTelefono, 'clienteTelefono', { max: 20 }).replace(/\D/g, '');
  if (telefono && !/^(57)?3\d{9}$/.test(telefono)) {
    throw new ErrorDatos('Un celular de Colombia tiene 10 dígitos y empieza por 3', 'clienteTelefono');
  }
  return {
    lineas,
    clienteNombre: texto(c.clienteNombre, 'clienteNombre', { max: 80 }),
    clienteTelefono: telefono && !telefono.startsWith('57') ? `57${telefono}` : telefono,
    nota: texto(c.nota, 'nota', { max: 300 }),
  };
}

// Qué estados se pueden alcanzar desde cada estado.
export const PASOS_PEDIDO = {
  nuevo: ['confirmado', 'cancelado'],
  confirmado: ['entregado', 'cancelado'],
  entregado: [],
  cancelado: ['nuevo'],
};
