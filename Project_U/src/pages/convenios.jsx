import React from 'react'
import Col from 'react-bootstrap/Col';
import Container from 'react-bootstrap/Container';
import Image from 'react-bootstrap/Image';
import Row from 'react-bootstrap/Row';

const MotoCategory = () => {
  return (
    <div className="py-4">
      {/* Marcas Section */}
      <h1 className="mb-4">Marcas</h1>
      <Container className="mb-5">
        <Row>
          <Col xs={6} sm={3} className="mb-4 text-center">
            <Image src="./imageConvenio/Bajaj-logo.jpg" rounded style={{ width: '100px', height: '100px' }} />
          </Col>
          <Col xs={6} sm={3} className="mb-4 text-center">
            <Image src="./imageConvenio/suzuki.jpg.png" rounded style={{ width: '100px', height: '100px' }} />
          </Col>
          <Col xs={6} sm={3} className="mb-4 text-center">
            <Image src="./imageConvenio/HERO.webp" rounded style={{ width: '100px', height: '100px' }} />
          </Col>
          <Col xs={6} sm={3} className="mb-4 text-center">
            <Image src="./imageConvenio/AKT.jpg" rounded style={{ width: '100px', height: '100px' }} />
          </Col>
        </Row>
      </Container>

      {/* Talleres Section with more spacing above */}
      <h1 className="mt-5 mb-4">Talleres</h1>
      <Container>
        <Row>
          <Col xs={6} sm={3} className="mb-4 text-center">
            <Image src="./imageConvenio/AKT.jpg" rounded style={{ width: '100px', height: '100px' }} />
          </Col>
          <Col xs={6} sm={3} className="mb-4 text-center">
            <Image src="./imageConvenio/Yamaha_Logo.jpg" rounded style={{ width: '100px', height: '100px' }} />
          </Col>
          <Col xs={6} sm={3} className="mb-4 text-center">
            <Image src="./imageConvenio/suzuki.jpg.png" rounded style={{ width: '100px', height: '100px' }} />
          </Col>
          <Col xs={6} sm={3} className="mb-4 text-center">
            <Image src="./imageConvenio/HERO.webp" rounded style={{ width: '100px', height: '100px' }} />
          </Col>
        </Row>
      </Container>
    </div>
  )
}

export default MotoCategory