import { useEffect, useState } from 'react';
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import { Col, Container, Row } from 'react-bootstrap';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import iconoUrl from 'leaflet/dist/images/marker-icon.png';
import iconoRetinaUrl from 'leaflet/dist/images/marker-icon-2x.png';
import sombraUrl from 'leaflet/dist/images/marker-shadow.png';
import { PUNTOS } from '../../config/tienda';

// Íconos del paquete instalado, en vez de pedirlos a otro servidor.
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({ iconUrl: iconoUrl, iconRetinaUrl: iconoRetinaUrl, shadowUrl: sombraUrl });

const CENTRO_COLOMBIA = [4.6, -74.08];

// Mueve el mapa cuando se elige un punto de la lista o se pide la ubicación.
function Enfocar({ destino }) {
  const map = useMap();
  useEffect(() => {
    if (destino) map.flyTo(destino.coords, destino.zoom, { duration: 0.8 });
  }, [map, destino]);
  return null;
}

export default function MapaTiendas() {
  const [destino, setDestino] = useState(null);
  const [miUbicacion, setMiUbicacion] = useState(null);
  const [error, setError] = useState('');

  const ubicarme = () => {
    if (!navigator.geolocation) {
      setError('Tu navegador no permite compartir la ubicación.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = [pos.coords.latitude, pos.coords.longitude];
        setMiUbicacion(coords);
        setDestino({ coords, zoom: 13 });
        setError('');
      },
      () => setError('No pudimos ver tu ubicación. Revisa el permiso del navegador.'),
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  return (
    <section className="seccion seccion--gris">
      <Container>
        <header className="encabezado-seccion">
          <span className="sobretitulo">Dónde estamos</span>
          <h2>Tiendas y talleres</h2>
        </header>
        <Row className="g-4">
          <Col lg={4}>
            <ul className="lista-puntos">
              {PUNTOS.map((p) => (
                <li key={p.nombre}>
                  <button type="button" onClick={() => setDestino({ coords: p.coords, zoom: 15 })}>
                    <i className={`bi ${p.tipo === 'taller' ? 'bi-wrench-adjustable' : 'bi-shop'}`} aria-hidden="true" />
                    <span>
                      <strong>{p.nombre}</strong>
                      <small>
                        {p.direccion} · {p.ciudad}
                      </small>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <button type="button" className="btn btn-outline-dark w-100 mt-3" onClick={ubicarme}>
              <i className="bi bi-geo-alt me-2" aria-hidden="true" />
              Ver dónde estoy
            </button>
            {error && <p className="small text-danger mt-2 mb-0">{error}</p>}
          </Col>
          <Col lg={8}>
            <MapContainer center={PUNTOS[0]?.coords ?? CENTRO_COLOMBIA} zoom={12} scrollWheelZoom={false} className="mapa">
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              />
              <Enfocar destino={destino} />
              {PUNTOS.map((p) => (
                <Marker key={p.nombre} position={p.coords}>
                  <Popup>
                    <strong>{p.nombre}</strong>
                    <br />
                    {p.direccion}
                    <br />
                    {p.ciudad}
                  </Popup>
                </Marker>
              ))}
              {miUbicacion && (
                <Marker position={miUbicacion}>
                  <Popup>Estás aquí</Popup>
                </Marker>
              )}
            </MapContainer>
          </Col>
        </Row>
      </Container>
    </section>
  );
}
