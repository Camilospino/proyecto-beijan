import { Link } from 'react-router-dom';
import { Container } from 'react-bootstrap';

export default function Proximamente({ titulo }) {
  return (
    <Container className="py-5 text-center pagina-mensaje">
      <i className="bi bi-tools numero-grande" aria-hidden="true" />
      <h1 className="h3">{titulo}</h1>
      <p className="text-body-secondary">Estamos construyendo esta sección. Muy pronto vas a poder usarla.</p>
      <Link to="/products" className="btn btn-primario">
        Mientras tanto, mira los repuestos
      </Link>
    </Container>
  );
}
