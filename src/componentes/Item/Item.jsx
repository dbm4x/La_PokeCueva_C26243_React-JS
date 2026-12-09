import { Link } from 'react-router-dom';
import { Card, Button } from 'react-bootstrap';
import { FaEye } from 'react-icons/fa';

export function Item({ id, nombre, precio, stock, imagen }) {
  return (
    <Card className="h-100 shadow-sm border-0 poke-card">
      <Card.Img
        variant="top"
        src={imagen}
        alt={nombre}
        style={{ height: 180, objectFit: 'contain', padding: '1rem' }}
      />
      <Card.Body className="d-flex flex-column">
        <Card.Title as="h3" className="fs-5">
          {nombre}
        </Card.Title>
        <Card.Text className="mb-1">Precio: ${precio}</Card.Text>
        <Card.Text className="text-muted mb-3">Stock: {stock}</Card.Text>
        <Button
          as={Link}
          to={`/producto/${id}`}
          variant="primary"
          className="mt-auto"
        >
          <FaEye className="me-2" />
          Ver detalle
        </Button>
      </Card.Body>
    </Card>
  );
}
