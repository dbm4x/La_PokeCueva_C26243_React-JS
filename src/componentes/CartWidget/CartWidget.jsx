import { NavLink } from 'react-router-dom';
import { Nav, Badge } from 'react-bootstrap';
import { FaShoppingCart } from 'react-icons/fa';
import { useCart } from '../../context/CartContext';

export function CartWidget() {
  const { cantidadTotal } = useCart();

  return (
    <Nav.Item as="li">
      <Nav.Link as={NavLink} to="/carrito">
        <FaShoppingCart className="me-1" aria-hidden="true" />
        Carrito
        {cantidadTotal > 0 && (
          <Badge bg="warning" text="dark" pill className="ms-1">
            <span className="visually-hidden">Productos en carrito: </span>
            {cantidadTotal}
          </Badge>
        )}
      </Nav.Link>
    </Nav.Item>
  );
}
