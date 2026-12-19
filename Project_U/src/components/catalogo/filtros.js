// Reglas del catálogo: qué filtros hay, cómo se ordena y cómo se lee la URL.
// Todo sale de src/data/productos.js.
import { CATEGORIAS, PRODUCTOS, buscarProductos, nombreCategoria } from '../../data/productos';

// Cada filtro lee de un campo del producto. Los filtros activos viven en la
// dirección (?categoria=frenos&marcaMoto=Yamaha), así se pueden compartir.
export const FILTROS = [
  { campo: 'categoria', titulo: 'Categoría', etiqueta: nombreCategoria },
  { campo: 'marcaMoto', titulo: 'Marca de moto' },
  { campo: 'modelo', titulo: 'Modelo' },
  { campo: 'cilindraje', titulo: 'Cilindraje' },
  { campo: 'marca', titulo: 'Marca del repuesto' },
  { campo: 'posicion', titulo: 'Posición' },
];

export const ORDENES = {
  relevancia: { texto: 'Destacados primero', fn: (a, b) => Number(b.destacado) - Number(a.destacado) },
  menor: { texto: 'Precio: menor a mayor', fn: (a, b) => a.precio - b.precio },
  mayor: { texto: 'Precio: mayor a menor', fn: (a, b) => b.precio - a.precio },
  nombre: { texto: 'Nombre (A–Z)', fn: (a, b) => a.nombre.localeCompare(b.nombre, 'es') },
};

export const valoresDe = (campo) => {
  const valores = new Set(PRODUCTOS.flatMap((p) => [p[campo]].flat()));
  if (campo === 'categoria') return CATEGORIAS.map((c) => c.id).filter((id) => valores.has(id));
  return [...valores].sort((a, b) => String(a).localeCompare(String(b), 'es', { numeric: true }));
};

// Cuántos productos del catálogo tienen ese valor.
export const cuantosCon = (campo, valor) =>
  PRODUCTOS.filter((p) => [p[campo]].flat().map(String).includes(String(valor))).length;

export const esOferta = (p) => p.etiqueta === 'oferta' || (p.precioAntes ?? 0) > p.precio;

export const descuento = (p) =>
  p.precioAntes > p.precio ? Math.round((1 - p.precio / p.precioAntes) * 100) : 0;

// Barra de precio: de 5.000 en 5.000, desde el más barato hasta un poco más
// que el más caro. El tope de la barra significa "sin límite".
const PASO = 5000;
const precios = PRODUCTOS.map((p) => p.precio);
export const PRECIO = {
  paso: PASO,
  min: Math.floor(Math.min(...precios) / PASO) * PASO,
  tope: Math.ceil(Math.max(...precios) / PASO) * PASO + PASO,
};

// Modelos de cada marca de moto. En cada producto, modelo[i] es de marcaMoto[i].
export const MODELOS_POR_MARCA = PRODUCTOS.reduce((mapa, p) => {
  p.marcaMoto.forEach((marca, i) => {
    const modelo = p.modelo[i];
    if (!modelo) return;
    mapa[marca] = [...new Set([...(mapa[marca] ?? []), modelo])].sort((a, b) => a.localeCompare(b, 'es'));
  });
  return mapa;
}, {});

// Lee la URL y devuelve el estado del catálogo.
export function leerParametros(params) {
  const activos = Object.fromEntries(FILTROS.map(({ campo }) => [campo, params.getAll(campo)]));
  const max = Number(params.get('max')) || null;
  return {
    texto: params.get('q') ?? '',
    orden: ORDENES[params.get('orden')] ? params.get('orden') : 'relevancia',
    vista: params.get('vista') === 'lista' ? 'lista' : 'cuadricula',
    soloOfertas: params.get('oferta') === '1',
    max: max && max < PRECIO.tope ? max : null,
    activos,
  };
}

export function filtrar({ texto, orden, soloOfertas, max, activos }) {
  let lista = texto.trim() ? buscarProductos(texto) : PRODUCTOS;
  for (const [campo, valores] of Object.entries(activos)) {
    if (valores.length === 0) continue;
    lista = lista.filter((p) => [p[campo]].flat().some((v) => valores.includes(String(v))));
  }
  if (soloOfertas) lista = lista.filter(esOferta);
  if (max) lista = lista.filter((p) => p.precio <= max);
  return [...lista].sort(ORDENES[orden].fn);
}

export const dosCifras = (n) => String(n).padStart(2, '0');
