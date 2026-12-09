import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Container, Button, Spinner, Alert, Card } from 'react-bootstrap';
import { Helmet } from 'react-helmet-async';
import { FaCartPlus, FaMinus, FaPlus, FaArrowLeft } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { doc, getDoc } from 'firebase/firestore';
import { db, PRODUCTOS_COLLECTION } from '../../firebase/config';
import { useCart } from '../../context/CartContext';

function ProductoDetalle() {
  const { id } = useParams();
  const { addToCart, getCantidadActual } = useCart();
  const [producto, setProducto] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [cantidad, setCantidad] = useState(1);

  useEffect(() => {
    const obtenerProducto = async () => {
      setCargando(true);
      setError(null);
      try {
        const docRef = doc(db, PRODUCTOS_COLLECTION, id);
        const resp = await getDoc(docRef);
        if (resp.exists()) {
          setProducto({ ...resp.data(), id: resp.id });
          setCantidad(1);
        } else {
          setError('Producto no encontrado.');
          setProducto(null);
        }
      } catch {
        setError('No se pudo cargar la información del producto');
      } finally {
        setCargando(false);
      }
    };

    if (id) obtenerProducto();
  }, [id]);

  const incrementar = () => {
    if (producto && cantidad < producto.stock) {
      setCantidad(cantidad + 1);
    }
  };

  const decrementar = () => {
    if (cantidad > 1) setCantidad(cantidad - 1);
  };

  const agregarAlCarrito = () => {
    addToCart(producto, cantidad);
    toast.success(`Agregaste ${cantidad} de ${producto.nombre} al carrito`);
  };

  if (cargando) {
    return (
      <Container className="text-center py-5">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Cargando detalle...</span>
        </Spinner>
        <p className="mt-3">Cargando detalle del producto...</p>
      </Container>
    );
  }

  if (error || !producto) {
    return (
      <Container className="py-4">
        <Alert variant="warning" role="alert">
          {error || 'Producto no encontrado.'}
        </Alert>
        <Button as={Link} to="/productos" variant="outline-primary">
          Volver al catálogo
        </Button>
      </Container>
    );
  }

  const cantidadEnCarrito = getCantidadActual(producto.id);

  return (
    <Container className="py-4 py-md-5" style={{ maxWidth: 720 }}>
      <Helmet>
        <title>{`${producto.nombre} | La PokéCueva`}</title>
        <meta name="description" content={producto.descripcion} />
      </Helmet>

      <Card className="border-0 shadow-sm">
        <Card.Body className="p-4 p-md-5">
          <div className="d-flex justify-content-start mb-4">
            <Button
              as={Link}
              to="/productos"
              variant="outline-secondary"
              size="sm"
            >
              <FaArrowLeft className="me-2" aria-hidden="true" />
              Volver al catálogo
            </Button>
          </div>

          <div className="text-center">
            <h1 className="h2 mb-3">{producto.nombre}</h1>
            <img
              src={producto.imagen}
              alt={producto.nombre}
              style={{ maxWidth: 280, width: '100%', objectFit: 'contain' }}
            />
            <h2 className="h3 mt-3">${producto.precio}</h2>
            <p>{producto.descripcion}</p>
            <p className="text-muted">Stock disponible: {producto.stock}</p>
            {cantidadEnCarrito > 0 && (
              <p className="small" aria-live="polite">
                Ya tenés {cantidadEnCarrito} en el carrito
              </p>
            )}

            <div
              className="d-flex align-items-center justify-content-center gap-3 my-3"
              role="group"
              aria-label="Selector de cantidad"
            >
              <Button
                variant="outline-secondary"
                onClick={decrementar}
                aria-label="Disminuir cantidad"
                disabled={cantidad <= 1}
              >
                <FaMinus aria-hidden="true" />
              </Button>
              <span className="fw-bold fs-5" aria-live="polite">
                {cantidad}
              </span>
              <Button
                variant="outline-secondary"
                onClick={incrementar}
                aria-label="Aumentar cantidad"
                disabled={cantidad >= producto.stock}
              >
                <FaPlus aria-hidden="true" />
              </Button>
            </div>

            <Button onClick={agregarAlCarrito} disabled={producto.stock < 1}>
              <FaCartPlus className="me-2" aria-hidden="true" />
              Agregar al carrito
            </Button>
          </div>
        </Card.Body>
      </Card>
    </Container>
  );
}

export default ProductoDetalle;
