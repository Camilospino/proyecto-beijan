import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Accordion, Button, Col, Container, Form, InputGroup, Row } from 'react-bootstrap';
import ProductCard from '../components/ProductCard';
import { CATEGORIAS, PRODUCTOS, buscarProductos, nombreCategoria } from '../data/productos';

// Cada filtro lee de un campo del producto. Los filtros activos viven en la
// dirección (?categoria=frenos&marcaMoto=Yamaha), así los enlaces del menú y
// del buscador de la portada abren la lista ya filtrada.
const FILTROS = [
  { campo: 'categoria', titulo: 'Categoría', etiqueta: nombreCategoria },
  { campo: 'marcaMoto', titulo: 'Marca de moto' },
  { campo: 'modelo', titulo: 'Modelo' },
  { campo: 'cilindraje', titulo: 'Cilindraje' },
  { campo: 'marca', titulo: 'Marca del repuesto' },
  { campo: 'posicion', titulo: 'Posición' },
];

const valoresDe = (campo) => {
  const valores = new Set(PRODUCTOS.flatMap((p) => [p[campo]].flat()));
  if (campo === 'categoria') return CATEGORIAS.map((c) => c.id).filter((id) => valores.has(id));
  return [...valores].sort((a, b) => String(a).localeCompare(String(b), 'es', { numeric: true }));
};

const ORDENES = {
  relevancia: { texto: 'Destacados primero', fn: (a, b) => Number(b.destacado) - Number(a.destacado) },
  menor: { texto: 'Precio: menor a mayor', fn: (a, b) => a.precio - b.precio },
  mayor: { texto: 'Precio: mayor a menor', fn: (a, b) => b.precio - a.precio },
  nombre: { texto: 'Nombre (A–Z)', fn: (a, b) => a.nombre.localeCompare(b.nombre, 'es') },
};

const Products = () => {
  const [params, setParams] = useSearchParams();
  const [verFiltros, setVerFiltros] = useState(false);
  const texto = params.get('q') ?? '';
  const orden = ORDENES[params.get('orden')] ? params.get('orden') : 'relevancia';

  const activos = useMemo(
    () => Object.fromEntries(FILTROS.map(({ campo }) => [campo, params.getAll(campo)])),
    [params]
  );
  const hayFiltros = Object.values(activos).some((v) => v.length > 0) || texto;

  const resultado = useMemo(() => {
    let lista = texto.trim() ? buscarProductos(texto) : PRODUCTOS;
    for (const [campo, valores] of Object.entries(activos)) {
      if (valores.length === 0) continue;
      lista = lista.filter((p) => [p[campo]].flat().some((v) => valores.includes(String(v))));
    }
    return [...lista].sort(ORDENES[orden].fn);
  }, [activos, texto, orden]);

  const actualizar = (cambio) => {
    const nuevos = new URLSearchParams(params);
    cambio(nuevos);
    setParams(nuevos, { replace: true });
  };

  const alternar = (campo, valor) =>
    actualizar((p) => {
      const actuales = p.getAll(campo);
      p.delete(campo);
      const siguientes = actuales.includes(valor) ? actuales.filter((v) => v !== valor) : [...actuales, valor];
      siguientes.forEach((v) => p.append(campo, v));
    });

  const ponerValor = (clave, valor) =>
    actualizar((p) => (valor ? p.set(clave, valor) : p.delete(clave)));

  const limpiar = () => setParams({}, { replace: true });

  const titulo =
    activos.categoria.length === 1 ? nombreCategoria(activos.categoria[0]) : 'Todos los repuestos';

  return (
    <Container className="py-5">
      <header className="encabezado-seccion mb-4">
        <span className="sobretitulo">Catálogo</span>
        <h1>{titulo}</h1>
      </header>

      <Row className="g-3 align-items-center mb-3">
        <Col md>
          <InputGroup>
            <InputGroup.Text>
              <i className="bi bi-search" aria-hidden="true" />
            </InputGroup.Text>
            <Form.Control
              placeholder="Buscar en el catálogo…"
              value={texto}
              onChange={(e) => ponerValor('q', e.target.value)}
              aria-label="Buscar en el catálogo"
            />
          </InputGroup>
        </Col>
        <Col md="auto">
          <Form.Select value={orden} onChange={(e) => ponerValor('orden', e.target.value)} aria-label="Ordenar">
            {Object.entries(ORDENES).map(([clave, { texto: t }]) => (
              <option key={clave} value={clave}>
                {t}
              </option>
            ))}
          </Form.Select>
        </Col>
      </Row>

      {hayFiltros && (
        <div className="d-flex flex-wrap align-items-center gap-2 mb-4">
          {FILTROS.flatMap(({ campo, titulo: t, etiqueta }) =>
            activos[campo].map((v) => (
              <button key={`${campo}-${v}`} type="button" className="chip" onClick={() => alternar(campo, v)}>
                {t}: {etiqueta ? etiqueta(v) : v} <i className="bi bi-x" aria-label="Quitar filtro" />
              </button>
            ))
          )}
          <Button variant="link" size="sm" className="text-body-secondary" onClick={limpiar}>
            Limpiar todo
          </Button>
        </div>
      )}

      <Row>
        <Col xs={12} className="d-md-none mb-3">
          <Button variant="outline-dark" className="w-100" onClick={() => setVerFiltros(!verFiltros)}>
            <i className="bi bi-funnel me-2" aria-hidden="true" />
            {verFiltros ? 'Ocultar filtros' : 'Mostrar filtros'}
          </Button>
        </Col>

        <Col md={3} className={`mb-4 ${verFiltros ? 'd-block' : 'd-none d-md-block'}`}>
          <aside className="panel-filtros">
            <h2 className="h6 text-uppercase mb-0 p-3">Filtrar por</h2>
            <Accordion defaultActiveKey={['categoria', 'marcaMoto']} alwaysOpen flush>
              {FILTROS.map(({ campo, titulo: t, etiqueta }) => (
                <Accordion.Item eventKey={campo} key={campo}>
                  <Accordion.Header>
                    {t}
                    {activos[campo].length > 0 && <span className="contador-filtro">{activos[campo].length}</span>}
                  </Accordion.Header>
                  <Accordion.Body className="py-2">
                    {valoresDe(campo).map((v) => (
                      <Form.Check
                        key={v}
                        id={`${campo}-${v}`}
                        type="checkbox"
                        label={etiqueta ? etiqueta(v) : v}
                        checked={activos[campo].includes(String(v))}
                        onChange={() => alternar(campo, String(v))}
                        className="mb-1"
                      />
                    ))}
                  </Accordion.Body>
                </Accordion.Item>
              ))}
            </Accordion>
          </aside>
        </Col>

        <Col md={9}>
          <p className="text-body-secondary small mb-3">
            {resultado.length} {resultado.length === 1 ? 'repuesto' : 'repuestos'}
          </p>
          {resultado.length === 0 ? (
            <div className="estado-vacio">
              <i className="bi bi-search" aria-hidden="true" />
              <h2 className="h5">No hay repuestos con esos filtros</h2>
              <p>Prueba quitando algún filtro o escríbenos y te lo conseguimos.</p>
              <Button className="btn-primario" onClick={limpiar}>
                Ver todo el catálogo
              </Button>
            </div>
          ) : (
            <Row xs={1} sm={2} lg={3} className="g-4">
              {resultado.map((p) => (
                <Col key={p.id}>
                  <ProductCard producto={p} />
                </Col>
              ))}
            </Row>
          )}
        </Col>
      </Row>
    </Container>
  );
};

export default Products;
