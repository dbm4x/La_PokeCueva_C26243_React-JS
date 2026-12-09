import { useEffect, useState } from 'react';
import {
  Container,
  Form,
  InputGroup,
  Spinner,
  Alert,
  Pagination,
} from 'react-bootstrap';
import { useLocation } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FaSearch } from 'react-icons/fa';
import { collection, getDocs } from 'firebase/firestore';
import { db, PRODUCTOS_COLLECTION } from '../../firebase/config';
import { ItemList } from '../ItemList/ItemList';

const ITEMS_POR_PAGINA = 6;

export function ItemListContainer({ Mensaje }) {
  const location = useLocation();
  const esCatalogo = location.pathname === '/productos';
  const [productos, setProductos] = useState([]);
  const [error, setError] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [busqueda, setBusqueda] = useState('');
  const [paginaActual, setPaginaActual] = useState(1);

  useEffect(() => {
    const obtenerProductos = async () => {
      setCargando(true);
      setError(null);
      try {
        const respuesta = await getDocs(collection(db, PRODUCTOS_COLLECTION));
        const lista = respuesta.docs.map((documento) => ({
          id: documento.id,
          ...documento.data(),
        }));
        setProductos(lista);
      } catch {
        setError('No se pudo cargar la información de los productos');
      } finally {
        setCargando(false);
      }
    };

    obtenerProductos();
  }, []);

  useEffect(() => {
    setPaginaActual(1);
  }, [busqueda]);

  const productosFiltrados = productos.filter((producto) =>
    (producto.nombre || '')
      .toLowerCase()
      .includes(busqueda.toLowerCase().trim())
  );

  const totalPaginas = Math.ceil(productosFiltrados.length / ITEMS_POR_PAGINA) || 1;
  const inicio = (paginaActual - 1) * ITEMS_POR_PAGINA;
  const productosPagina = productosFiltrados.slice(
    inicio,
    inicio + ITEMS_POR_PAGINA
  );

  const irAPagina = (numero) => {
    setPaginaActual(numero);
    window.scrollTo(0, 0);
  };

  const numerosPagina = [];
  for (let i = 1; i <= totalPaginas; i++) {
    numerosPagina.push(i);
  }

  if (cargando) {
    return (
      <Container className="text-center py-5">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Cargando productos...</span>
        </Spinner>
        <p className="mt-3">Cargando productos, por favor esperá...</p>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="py-4">
        <Alert variant="danger" role="alert">
          Error: {error}
        </Alert>
      </Container>
    );
  }

  return (
    <Container className="py-3 py-md-4">
      {esCatalogo && (
        <Helmet>
          <title>{`${Mensaje} | La PokéCueva`}</title>
          <meta
            name="description"
            content={`${Mensaje} de La PokéCueva`}
          />
        </Helmet>
      )}

      <h2 className="text-center mb-3">{Mensaje}</h2>

      <InputGroup className="mb-4 mx-auto" style={{ maxWidth: 480 }}>
        <InputGroup.Text id="icono-busqueda">
          <FaSearch aria-hidden="true" />
        </InputGroup.Text>
        <Form.Control
          type="search"
          placeholder="Buscar cartas por nombre..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          aria-label="Buscar productos"
          aria-describedby="icono-busqueda"
        />
      </InputGroup>

      {productosFiltrados.length === 0 ? (
        <Alert variant="info" className="text-center">
          No se encontraron productos
          {busqueda ? ` para "${busqueda}"` : '.'}
        </Alert>
      ) : (
        <>
          <ItemList productos={productosPagina} />

          {totalPaginas > 1 && (
            <nav aria-label="Paginación de productos" className="d-flex justify-content-center mt-3">
              <Pagination>
                <Pagination.Prev
                  disabled={paginaActual === 1}
                  onClick={() => irAPagina(paginaActual - 1)}
                  aria-label="Página anterior"
                />
                {numerosPagina.map((numero) => (
                  <Pagination.Item
                    key={numero}
                    active={numero === paginaActual}
                    onClick={() => irAPagina(numero)}
                    aria-label={`Ir a la página ${numero}`}
                  >
                    {numero}
                  </Pagination.Item>
                ))}
                <Pagination.Next
                  disabled={paginaActual === totalPaginas}
                  onClick={() => irAPagina(paginaActual + 1)}
                  aria-label="Página siguiente"
                />
              </Pagination>
            </nav>
          )}
        </>
      )}
    </Container>
  );
}
