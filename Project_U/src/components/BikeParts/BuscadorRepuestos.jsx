import { useState } from 'react';
import { Container, Form, Button, Row, Col } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { PRODUCTOS } from '../../data/productos';

// Modelos por marca para ayudar a elegir. Solo se filtra por modelo cuando algún
// producto del catálogo lo tiene registrado como compatible; si no, se filtra
// por marca, que es el dato que sí traen todos los productos.
const MODELOS = {
  Yamaha: ['FZ 3.0', 'FZ25', 'XTZ 125', 'XTZ 150', 'XT 250', 'MT15', 'MT03', 'MT07', 'MT09', 'R15'],
  Suzuki: ['Gixxer FI 150', 'Gixxer SF 150', 'Gixxer SF 250', 'Gixxer 250', 'GN 125', 'DR 150', 'GSX-8S', 'GSX-S1000'],
  AKT: ['NKD 125', '250R', 'CR4 150', 'CR4 250', 'TTR 200', 'TT 200'],
  Honda: ['CB100', 'CB125F', 'CB190R', 'NX 190', 'CB300F', 'CB650', 'CBR 1000', 'XR150', 'XR190', 'XRE300'],
  Bajaj: ['Pulsar P150', 'Pulsar NS125', 'Pulsar N160', 'Pulsar NS 200', 'Pulsar 200', 'RS 200', 'Pulsar N250', 'Dominar 250', 'Dominar 400'],
  Hero: ['Eco 100', 'Splendor Xpro 110', 'Ignitor 125', 'Hunk 160R', 'Xpulse 200'],
  TVS: ['Sport 100', 'Raider 125', 'Apache RTR 160', 'Apache RTR 200', 'Apache RTR 310'],
  Victory: ['Combat 100', 'Bomber 125', 'Nitro 125', 'MRX 125', 'MRX 150', 'MRX 200'],
  Benelli: ['TNT 135', 'TNT 150', 'TNT 180S', 'TRK 502'],
  Kawasaki: ['KLX 140', 'Versys 300', 'Z400', 'Ninja 500', 'Versys 650', 'Z900', 'Ninja ZX-6R'],
  BMW: ['G310R', 'G310GS', 'F850GS'],
};

const MODELOS_EN_CATALOGO = new Set(PRODUCTOS.flatMap((p) => p.modelo));

const BuscadorRepuestos = () => {
  const navigate = useNavigate();
  const [marca, setMarca] = useState('');
  const [modelo, setModelo] = useState('');

  const buscar = (e) => {
    e.preventDefault();
    if (!marca) return;
    const params = new URLSearchParams({ marcaMoto: marca });
    if (modelo && MODELOS_EN_CATALOGO.has(modelo)) params.append('modelo', modelo);
    navigate(`/products?${params}`);
  };

  return (
    <Container className="buscador-moto-contenedor">
      <Form className="buscador-moto" onSubmit={buscar}>
        <div className="buscador-moto__titulo">
          <i className="bi bi-search" aria-hidden="true" />
          <span>
            <strong>Busca por tu moto</strong>
            <small>Elige la marca y te mostramos lo que le sirve</small>
          </span>
        </div>
        <Row className="g-2 flex-grow-1">
          <Col sm>
            <Form.Select
              value={marca}
              onChange={(e) => {
                setMarca(e.target.value);
                setModelo('');
              }}
              aria-label="Marca de la moto"
              required
            >
              <option value="">Marca</option>
              {Object.keys(MODELOS).map((m) => (
                <option key={m}>{m}</option>
              ))}
            </Form.Select>
          </Col>
          <Col sm>
            <Form.Select
              value={modelo}
              onChange={(e) => setModelo(e.target.value)}
              disabled={!marca}
              aria-label="Modelo de la moto (opcional)"
            >
              <option value="">Modelo (opcional)</option>
              {(MODELOS[marca] ?? []).map((m) => (
                <option key={m}>{m}</option>
              ))}
            </Form.Select>
          </Col>
          <Col sm="auto">
            <Button type="submit" className="btn-primario w-100" disabled={!marca}>
              Buscar repuestos
            </Button>
          </Col>
        </Row>
      </Form>
    </Container>
  );
};

export default BuscadorRepuestos;
