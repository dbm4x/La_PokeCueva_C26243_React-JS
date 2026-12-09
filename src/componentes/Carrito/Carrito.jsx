import { Link } from 'react-router-dom';
import { Container, Button, ListGroup, Alert } from 'react-bootstrap';
import { Helmet } from 'react-helmet-async';
import { FaTrash, FaShoppingBag, FaArrowRight } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { useCart } from '../../context/CartContext';

function Carrito() {
  const { carrito, cantidadTotal, removeItem, clearCart, getCartTotal } =
    useCart();

  if (carrito.length === 0) {
    return (
      <Container className="py-5 text-center">
        <Helmet>
          <title>Carrito | La PokéCueva</title>
        </Helmet>
        <FaShoppingBag size={48} className="mb-3 text-muted" />
        <h1>Carrito</h1>
        <p>Todavía no agregaste productos.</p>
        <Button as={Link} to="/productos">
          Ver catálogo
        </Button>
      </Container>
    );
  }

  return (
    <Container className="py-4 py-md-5" style={{ maxWidth: 720 }}>
      <Helmet>
        <title>{`Carrito (${cantidadTotal}) | La PokéCueva`}</title>
        <meta
          name="description"
          content="Revisá los productos de tu carrito en La PokéCueva"
        />
      </Helmet>

      <h1 className="mb-5">Carrito ({cantidadTotal})</h1>

      <ListGroup className="mb-4">
        {carrito.map((item) => (
          <ListGroup.Item
            key={item.id}
            className="d-flex flex-wrap align-items-center gap-3 py-3"
          >
            <img
              src={item.imagen}
              alt={item.nombre}
              width={70}
              height={70}
              style={{ objectFit: 'contain' }}
            />
            <div className="flex-grow-1">
              <h3 className="h6 mb-1">{item.nombre}</h3>
              <p className="mb-0 small">
                Cantidad: {item.cantidad} - ${item.precio} c/u
              </p>
              <p className="mb-0 fw-semibold">
                Subtotal: ${item.precio * item.cantidad}
              </p>
            </div>
            <Button
              variant="outline-danger"
              size="sm"
              onClick={() => {
                removeItem(item.id);
                toast.info(`${item.nombre} eliminado del carrito`);
              }}
            >
              <FaTrash className="me-1" />
              Eliminar
            </Button>
          </ListGroup.Item>
        ))}
      </ListGroup>

      <Alert variant="light" className="border">
        <h2 className="h4 mb-0">Total: ${getCartTotal()}</h2>
      </Alert>

      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
        <Button
          variant="outline-danger"
          onClick={() => {
            clearCart();
            toast.info('Carrito vaciado');
          }}
        >
          Vaciar carrito
        </Button>
        <Button as={Link} to="/checkout">
          Finalizar compra
          <FaArrowRight className="ms-2" aria-hidden="true" />
        </Button>
      </div>
    </Container>
  );
}

export default Carrito;
