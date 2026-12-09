import { Row, Col } from 'react-bootstrap';
import { Item } from '../Item/Item';

export function ItemList({ productos }) {
  return (
    <Row>
      {productos.map((prod) => (
        <Col key={prod.id} xs={12} sm={6} lg={4} className="mb-4">
          <Item {...prod} />
        </Col>
      ))}
    </Row>
  );
}
