import { Link, useSearchParams } from 'react-router-dom';
import { Col, Container, Row } from 'react-bootstrap';
import ProductCard from './ProductCard';
import { CATEGORIAS, buscarProductos } from '../data/productos';

// Busca en el catálogo de src/data/productos.js. Antes pedía los datos a
// localhost:8080, un servidor que no existe, y siempre fallaba.
const SearchResults = () => {
  const [params] = useSearchParams();
  const consulta = params.get('q')?.trim() ?? '';
  const resultados = buscarProductos(consulta);

  return (
    <Container className="py-5">
      <header className="encabezado-seccion mb-4">
        <span className="sobretitulo">Búsqueda</span>
        <h1>
          {resultados.length} {resultados.length === 1 ? 'resultado' : 'resultados'} para “{consulta}”
        </h1>
      </header>

      {resultados.length === 0 ? (
        <div className="estado-vacio">
          <i className="bi bi-search" aria-hidden="true" />
          <h2 className="h5">No encontramos “{consulta}”</h2>
          <p>Revisa cómo está escrito, usa una palabra más general o busca por categoría:</p>
          <div className="d-flex flex-wrap justify-content-center gap-2">
            {CATEGORIAS.map((c) => (
              <Link key={c.id} to={`/products?categoria=${c.id}`} className="chip">
                {c.nombre}
              </Link>
            ))}
          </div>
        </div>
      ) : (
        <Row xs={1} sm={2} lg={4} className="g-4">
          {resultados.map((p) => (
            <Col key={p.id}>
              <ProductCard producto={p} />
            </Col>
          ))}
        </Row>
      )}
    </Container>
  );
};

export default SearchResults;
