import { Link } from 'react-router-dom';
import { Container } from 'react-bootstrap';

export default function NoEncontrada() {
  return (
    <Container className="py-5 text-center pagina-mensaje">
      <span className="numero-grande">404</span>
      <h1 className="h3">Esta página no existe</h1>
      <p className="text-body-secondary">Puede que el enlace esté mal escrito o que el producto ya no esté.</p>
      <div className="d-flex justify-content-center gap-2">
        <Link to="/" className="btn btn-primario">
          Ir al inicio
        </Link>
        <Link to="/products" className="btn btn-outline-dark">
          Ver productos
        </Link>
      </div>
    </Container>
  );
}
