import React, { useState, useEffect } from 'react';
import { Container, Card, Form, Button, Row, Col, Alert, Spinner } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';

const BuscadorRepuestos = () => {
  const navigate = useNavigate(); {/* Abrir nueva página al hacer clic en "Buscar repuestos" */}
  const [formData, setFormData] = useState({
    marca: '',
    modelo: '',
    anio: '',
    cilindraje: ''
  });
  const [modelos, setModelos] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [submitted, setSubmitted] = useState(false)

  // Datos de ejemplo - en un caso real vendría de una API
  const marcasData = [
    { id: 'yamaha', nombre: 'Yamaha' },
    { id: 'Suzuki', nombre: 'Suzuki' },
    { id: 'AKT', nombre: 'AKT' },
    { id: 'Honda', nombre: 'Honda' },
    { id: 'Bajaj', nombre: 'Bajaj' },
    { id: 'Hero', nombre: 'Hero' },
    { id: 'TVS', nombre: 'TVS' },
    { id: 'Victory', nombre: 'Victory' },
    { id: 'Benelli', nombre: 'Benelli' },
    { id: 'Kawasaki', nombre: 'Kawasaki' },
    { id: 'bmw', nombre: 'BMW' }

  ];

  const modelosData = {
    yamaha: ['FZ 3.0', 'FZ25', 'XTZ 125', 'XTZ 150', 'XT 250', 'MT15', 'MT03', 'MT07', 'MT09'],
    suzuki: ['GIXXER FI 150 ABS', 'GIXXER FI 150', 'GIXXER SF 150', 'GIXXER SF 250', 'GIXXER 250', 'GN 125', 'DR 150', 'DR 150 FI ABS', 'GSX-8S', 'GSX-S1000', 'GSX-S1000GT'],
    akt: ['NKD125', '250R', 'CR4 150', 'CR4 250', 'TTR 200', 'TT200', 'VOGE RALLY 300', 'VOGE 300 DS'],
    honda: ['CB100', 'CB125F STD', 'CB125 DLX', 'CB190R 2.0', 'NX 190 2025', 'NX 190', 'CB300F', 'CB650', 'CB 1000R', 'CBR 1000', 'XR150', 'XR190', 'XRE300'],
    bajaj: ['PULSAR P150', 'PULSAR NS125', 'PULSAR N160', 'PULSAR NS200FI', 'PUSLAR N250', 'DOMINAR 250', 'DOMINAR 400'],
    hero: ['ECO 100', 'ECO 100T', 'ECO DELUXE 100', 'SPLENDOR XPRO 110', 'IGNITOR 125', 'HUNK 150XT', 'HUNK 160R', 'HUNK 160R 4V', 'PULSE 200T', 'XPULSE 200 ADVANCE', 'XPULSE 200 4V', 'XPULSE 200 PRO 4V'],
    tvs: ['SPORT 100 KLS', 'SPORT 100 ELS SP', 'RAIDER 125', 'APACHE RTR 160 4V', 'AOACHE RTR 4V FI ABS', 'APACHE RTR 200 4V', 'APACHE RTR 310', 'APACHE RTR 310PRO'],
    victory: ['COMBAT 100', 'BOMBER 125', 'NITRO 125', 'SWITCH 15', 'MRX 125', 'MRX 125', 'MRX 150', 'MRX 200', 'MRX 200 ARIZONA'],
    benelli: ['TNT 135', 'TNT 150', 'TNT 150PRO X', 'TNT 180S PRO X', 'TRK 502', 'TRK 502X'],
    kawasaki: [' KLX 140', 'VERSY 300', 'Z400', 'Z500', 'NINJA 500', 'VERSYS 650', 'Z900', 'VERSYS 1000', 'NINJA ZX-6R', 'ZH2', 'NINJA ZX-10R', 'NINJA ZX-4RR', 'KX 250'],
    
    
  };

  const anios = Array.from({ length: 25 }, (_, i) => 2025 - i)
  const cilindrajesComunes = ['100', '110', '150', '160', '180', '190', '200', '250', '300', '400', '500', '600', '700', '800', '900', '1000', '1200', '1250', '1300']

  useEffect(() => {
    if (formData.marca) {
      setModelos(modelosData[formData.marca.toLowerCase()] || [])
      setFormData(prev => ({ ...prev, modelo: '' }))
    } else {
      setModelos([])
    }
  }, [formData.marca])

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setError('')
  };

  const isFormComplete = () =>{
    return formData.marca && formData.modelo && formData.anio && formData.cilindraje
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    if (!formData.marca) {
      setError('Por favor seleccione una marca');
      return
    }

    if(!isFormComplete()){
      setError('Por favor seleccione una marca')
    }

    if(!isFormComplete()){
      setError('Por favor complete todos los campos')
    }
    setIsLoading(true)

    setTimeout(() => {
      console.log('Buscando repuestos para:', formData)
      setIsLoading(false)
      setSubmitted(true)

      const queryParams = new URLSearchParams({
        marca: formData.marca,
        modelo: formData.modelo,
        anio: formData.anio,
        cilindraje: formData.cilindraje
      }).toString();

      navigate(`/result_parts?${queryParams}`)

      setTimeout(() => setSubmitted(false), 3000);
    }, 800);
  };

  return (
    <Container fluid className="py-4">
      <Card className="bg-light">
        <Card.Body>
          <Card.Title className="mb-4">Encuentra los repuestos que necesitas tu moto</Card.Title>

          <Form onSubmit={handleSubmit}>
            <Row className="mb-3">
              <Col md={6} lg={3} className="mb-3 mb-lg-0">
                <Form.Group>
                  <Form.Label>
                    <span className="me-1">🏍️</span>Marca
                  </Form.Label>
                  <Form.Select
                    name="marca"
                    value={formData.marca}
                    onChange={handleChange}
                  >
                    <option value="">Seleccione una marca</option>
                    {marcasData.map(marca => (
                      <option key={marca.id} value={marca.id}>{marca.nombre}</option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>

              <Col md={6} lg={3} className="mb-3 mb-lg-0">
                <Form.Group>
                  <Form.Label>
                    <span className="me-1">📋</span>Modelo
                  </Form.Label>
                  <Form.Select
                    name="modelo"
                    value={formData.modelo}
                    onChange={handleChange}
                    disabled={!formData.marca}
                  >
                    <option value="">Seleccione un modelo</option>
                    {modelos.map(modelo => (
                      <option key={modelo} value={modelo}>{modelo}</option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>

              <Col md={6} lg={3} className="mb-3 mb-lg-0">
                <Form.Group>
                  <Form.Label>
                    <span className="me-1">📅</span>Año
                  </Form.Label>
                  <Form.Select
                    name="anio"
                    value={formData.anio}
                    onChange={handleChange}
                  >
                    <option value="">Seleccione un año</option>
                    {anios.map(anio => (
                      <option key={anio} value={anio}>{anio}</option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>

              <Col md={6} lg={3}>
                <Form.Group>
                  <Form.Label>
                    <span className="me-1">⚙️</span>Cilindraje
                  </Form.Label>
                  <Form.Select
                    name="cilindraje"
                    value={formData.cilindraje}
                    onChange={handleChange}
                  >
                    <option value="">Seleccione cilindraje</option>
                    {cilindrajesComunes.map(cilindraje => (
                      <option key={cilindraje} value={cilindraje}>{cilindraje}</option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>

            {error && (
              <Alert variant="danger" className="mb-3">
                {error}
              </Alert>
            )}

            <div className="d-flex justify-content-center">
              <Button
                type="submit"
                variant="primary"
                disabled={isLoading || !isFormComplete()}
                className="px-4"
              >
                {isLoading ? (
                  <>
                    <Spinner
                      as="span"
                      animation="border"
                      size="sm"
                      role="status"
                      aria-hidden="true"
                      className="me-2"
                    />
                    Buscando...
                  </>
                ) : 'BUSCAR REPUESTOS'}
              </Button>
            </div>
          </Form>

          {submitted && (
            <Alert variant="success" className="mt-3">
              ✓ Búsqueda completada. Mostrando resultados para {formData.marca.toUpperCase()} {formData.modelo} {formData.anio} {formData.cilindraje}L
            </Alert>
          )}
        </Card.Body>
      </Card>
    </Container> 
  );
};

export default BuscadorRepuestos;
