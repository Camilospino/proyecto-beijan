import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

const useQuery = () => new URLSearchParams(useLocation().search);

const SearchResults = () => {
  const query = useQuery();
  const search = query.get('q')?.toLowerCase() || '';
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    
    // Utilizamos AbortController para poder cancelar la petición si es necesario
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000); // 15 segundos de timeout
    
    fetch(`http://localhost:8080/api/products?q=${encodeURIComponent(search)}`, {
      signal: controller.signal,
      headers: {
        'Accept': 'application/json'
      }
    })
      .then(res => {
        clearTimeout(timeoutId);
        if (!res.ok) {
          throw new Error(`Error ${res.status}: ${res.statusText}`);
        }
        return res.json();
      })
      .then(data => {
        console.log('Datos recibidos:', data); // Útil para depuración
        setProducts(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(err => {
        clearTimeout(timeoutId);
        console.error('Error al buscar productos:', err);
        setError(err.name === 'AbortError' 
          ? 'La búsqueda ha tardado demasiado tiempo. Por favor, inténtalo de nuevo.' 
          : 'Hubo un problema al buscar productos');
        setLoading(false);
      });
      
    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [search]);

  return (
    <div className="container mt-4">
      <h3>Resultados de búsqueda para: <strong>{search}</strong></h3>
      
      {loading && (
        <div className="text-center my-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Cargando...</span>
          </div>
          <p className="mt-2">Buscando productos...</p>
        </div>
      )}
      
      {error && <div className="alert alert-danger">{error}</div>}
      
      {!loading && products.length === 0 && !error && (
        <div className="alert alert-warning">
          No se encontraron productos para "{search}".
          <hr />
          <p className="mb-0">Sugerencias:</p>
          <ul>
            <li>Revisa la ortografía de las palabras</li>
            <li>Utiliza palabras más generales</li>
            <li>Prueba con términos relacionados</li>
          </ul>
        </div>
      )}
      
      {!loading && products.length > 0 && (
        <div className="row row-cols-1 row-cols-md-3 g-4 mt-2">
          {products.map(product => (
            <div key={product.id} className="col">
              <div className="card h-100">
                {product.imageURL && (
                  <img 
                    src={product.imageURL} 
                    className="card-img-top p-3" 
                    alt={product.name}
                    style={{ height: '200px', objectFit: 'contain' }}
                    onError={(e) => {e.target.src = '/placeholder-image.jpg'}}
                  />
                )}
                <div className="card-body">
                  <h5 className="card-title">{product.name}</h5>
                  <p className="card-text">{product.description}</p>
                </div>
                <div className="card-footer d-flex justify-content-between align-items-center">
                  <span className="text-primary fw-bold">${product.price}</span>
                  <span className={`badge ${product.stock > 10 ? 'bg-success' : 'bg-warning'}`}>
                    Stock: {product.stock}
                  </span>
                </div>
                <div className="card-footer text-center">
                  <button className="btn btn-primary">Añadir al carrito</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SearchResults;