import { Form, Button, Row, Col } from 'react-bootstrap';
import { FaSave, FaTimes } from 'react-icons/fa';

export function FormularioProducto({
  datosForm,
  manejarCambio,
  manejarEnvio,
  modoEdicion,
  cancelarEdicion,
  enviando,
}) {
  return (
    <Form
      id="formulario-producto"
      onSubmit={manejarEnvio}
      aria-labelledby="titulo-formulario-producto"
    >
      <h3 id="titulo-formulario-producto" className="h4 mb-4 pb-1">
        {modoEdicion ? 'Editar producto' : 'Agregar nuevo producto'}
      </h3>

      <Row className="gy-1">
        <Col xs={12} md={6}>
          <Form.Group className="mb-4" controlId="nombre">
            <Form.Label className="mb-2">Nombre</Form.Label>
            <Form.Control
              type="text"
              name="nombre"
              value={datosForm.nombre}
              onChange={manejarCambio}
              required
            />
          </Form.Group>
        </Col>
        <Col xs={12} md={3}>
          <Form.Group className="mb-4" controlId="precio">
            <Form.Label className="mb-2">Precio</Form.Label>
            <Form.Control
              type="number"
              name="precio"
              value={datosForm.precio}
              onChange={manejarCambio}
              min="1"
              required
            />
          </Form.Group>
        </Col>
        <Col xs={12} md={3}>
          <Form.Group className="mb-4" controlId="stock">
            <Form.Label className="mb-2">Stock</Form.Label>
            <Form.Control
              type="number"
              name="stock"
              value={datosForm.stock}
              onChange={manejarCambio}
              min="0"
              required
            />
          </Form.Group>
        </Col>
      </Row>

      <Form.Group className="mb-4" controlId="descripcion">
        <Form.Label className="mb-2">Descripción</Form.Label>
        <Form.Control
          as="textarea"
          rows={3}
          name="descripcion"
          value={datosForm.descripcion}
          onChange={manejarCambio}
          required
        />
      </Form.Group>

      <Form.Group className="mb-4" controlId="imagen">
        <Form.Label className="mb-2">URL de imagen</Form.Label>
        <Form.Control
          type="text"
          name="imagen"
          value={datosForm.imagen}
          onChange={manejarCambio}
          placeholder="https://..."
          required
        />
        {modoEdicion && datosForm.imagen && (
          <div className="mt-3">
            <p className="mb-2 small text-muted">Imagen actual:</p>
            <img
              src={datosForm.imagen}
              alt={`Vista previa de ${datosForm.nombre || 'producto'}`}
              style={{ width: 100, height: 100, objectFit: 'contain' }}
            />
          </div>
        )}
      </Form.Group>

      <Form.Group className="mb-5" controlId="categoria">
        <Form.Label className="mb-2">Categoría</Form.Label>
        <Form.Control
          type="text"
          name="categoria"
          value={datosForm.categoria}
          onChange={manejarCambio}
          placeholder="TCG"
        />
      </Form.Group>

      <div className="d-flex flex-wrap gap-2 pt-2">
        <Button type="submit" disabled={enviando}>
          <FaSave className="me-2" aria-hidden="true" />
          {enviando
            ? 'Guardando...'
            : modoEdicion
              ? 'Actualizar producto'
              : 'Guardar producto'}
        </Button>
        {modoEdicion && (
          <Button
            type="button"
            variant="outline-secondary"
            onClick={cancelarEdicion}
          >
            <FaTimes className="me-2" aria-hidden="true" />
            Cancelar edición
          </Button>
        )}
      </div>
    </Form>
  );
}
