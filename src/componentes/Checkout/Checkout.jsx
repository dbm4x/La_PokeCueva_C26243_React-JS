import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Container,
  Button,
  Form,
  Row,
  Col,
  Card,
  ListGroup,
  Alert,
  ProgressBar,
} from 'react-bootstrap';
import { Helmet } from 'react-helmet-async';
import {
  FaArrowLeft,
  FaArrowRight,
  FaCheck,
  FaCopy,
  FaMapMarkerAlt,
  FaCreditCard,
} from 'react-icons/fa';
import { toast } from 'react-toastify';
import { addDoc, collection } from 'firebase/firestore';
import { db, PEDIDOS_COLLECTION } from '../../firebase/config';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';

const direccionVacia = {
  nombre: '',
  telefono: '',
  calle: '',
  ciudad: '',
  provincia: '',
  codigoPostal: '',
};

const ALIAS_PAGO = 'pokecueva.tienda';
const CBU_PAGO = '0000003100010000000001';
const TITULAR_PAGO = 'La PokeCueva S.A.';

function Checkout() {
  const { carrito, cantidadTotal, getCartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [paso, setPaso] = useState(1);
  const [facturacion, setFacturacion] = useState(direccionVacia);
  const [entrega, setEntrega] = useState(direccionVacia);
  const [copiarFacturacion, setCopiarFacturacion] = useState(false);
  const [comprobante, setComprobante] = useState('');
  const [error, setError] = useState(null);
  const [ordenId, setOrdenId] = useState(null);

  const total = getCartTotal();
  const progreso = paso === 4 ? 100 : (paso / 3) * 100;

  if (carrito.length === 0 && paso !== 4) {
    return (
      <Container className="py-5 text-center">
        <Helmet>
          <title>Finalizar compra | La PokéCueva</title>
        </Helmet>
        <h1>Finalizar compra</h1>
        <p>Tu carrito está vacío. Agregá productos para continuar.</p>
        <Button as={Link} to="/productos">
          Ver productos
        </Button>
      </Container>
    );
  }

  const manejarFacturacion = (e) => {
    const { name, value } = e.target;
    const nueva = { ...facturacion, [name]: value };
    setFacturacion(nueva);
    if (copiarFacturacion) setEntrega(nueva);
  };

  const manejarEntrega = (e) => {
    const { name, value } = e.target;
    setEntrega((prev) => ({ ...prev, [name]: value }));
  };

  const manejarCopiar = (e) => {
    const checked = e.target.checked;
    setCopiarFacturacion(checked);
    if (checked) setEntrega({ ...facturacion });
  };

  const validarDireccion = (dir, etiqueta) => {
    if (!dir.nombre.trim()) return `Completá el nombre en ${etiqueta}.`;
    if (!dir.telefono.trim()) return `Completá el teléfono en ${etiqueta}.`;
    if (!dir.calle.trim()) return `Completá la calle en ${etiqueta}.`;
    if (!dir.ciudad.trim()) return `Completá la ciudad en ${etiqueta}.`;
    if (!dir.provincia.trim()) return `Completá la provincia en ${etiqueta}.`;
    if (!dir.codigoPostal.trim()) {
      return `Completá el código postal en ${etiqueta}.`;
    }
    return null;
  };

  const irADirecciones = () => {
    setError(null);
    if (!user) {
      setError('Para continuar con la compra necesitás iniciar sesión.');
      return;
    }
    setPaso(2);
    window.scrollTo(0, 0);
  };

  const irAPago = () => {
    setError(null);
    const errorFact = validarDireccion(facturacion, 'facturación');
    if (errorFact) {
      setError(errorFact);
      return;
    }
    const errorEnt = validarDireccion(entrega, 'entrega');
    if (errorEnt) {
      setError(errorEnt);
      return;
    }
    setPaso(3);
    window.scrollTo(0, 0);
  };

  const confirmarPago = async (e) => {
    e.preventDefault();
    setError(null);

    if (comprobante.trim().length < 4) {
      setError(
        'Ingresá un número de operación o referencia del pago (mínimo 4 caracteres).'
      );
      return;
    }

    const codigo = `PC-${Date.now().toString().slice(-8)}`;

    try {
      await addDoc(collection(db, PEDIDOS_COLLECTION), {
        codigo,
        email: user.email,
        userId: user.uid,
        items: carrito.map((item) => ({
          id: item.id,
          nombre: item.nombre,
          precio: item.precio,
          cantidad: item.cantidad,
        })),
        total,
        facturacion,
        entrega,
        comprobante: comprobante.trim(),
        fecha: new Date().toISOString(),
        estado: 'pendiente',
      });

      setOrdenId(codigo);
      clearCart();
      setPaso(4);
      toast.success('¡Compra registrada con éxito!');
      window.scrollTo(0, 0);
    } catch {
      setError('No se pudo guardar el pedido. Intentá de nuevo.');
      toast.error('Error al registrar el pedido');
    }
  };

  const copiarTexto = async (texto, mensaje) => {
    try {
      await navigator.clipboard.writeText(texto);
      toast.info(mensaje);
    } catch {
      toast.error('No se pudo copiar. Copialo manualmente.');
    }
  };

  const renderCamposDireccion = (valores, onChange, prefijo, deshabilitado) => (
    <Row>
      <Col md={6}>
        <Form.Group className="mb-3" controlId={`${prefijo}-nombre`}>
          <Form.Label>Nombre completo</Form.Label>
          <Form.Control
            name="nombre"
            value={valores.nombre}
            onChange={onChange}
            disabled={deshabilitado}
            required
          />
        </Form.Group>
      </Col>
      <Col md={6}>
        <Form.Group className="mb-3" controlId={`${prefijo}-telefono`}>
          <Form.Label>Teléfono</Form.Label>
          <Form.Control
            name="telefono"
            value={valores.telefono}
            onChange={onChange}
            disabled={deshabilitado}
            placeholder="Ej: 11 2345-6789"
            required
          />
        </Form.Group>
      </Col>
      <Col xs={12}>
        <Form.Group className="mb-3" controlId={`${prefijo}-calle`}>
          <Form.Label>Calle y número</Form.Label>
          <Form.Control
            name="calle"
            value={valores.calle}
            onChange={onChange}
            disabled={deshabilitado}
            required
          />
        </Form.Group>
      </Col>
      <Col md={4}>
        <Form.Group className="mb-3" controlId={`${prefijo}-ciudad`}>
          <Form.Label>Ciudad</Form.Label>
          <Form.Control
            name="ciudad"
            value={valores.ciudad}
            onChange={onChange}
            disabled={deshabilitado}
            required
          />
        </Form.Group>
      </Col>
      <Col md={4}>
        <Form.Group className="mb-3" controlId={`${prefijo}-provincia`}>
          <Form.Label>Provincia</Form.Label>
          <Form.Control
            name="provincia"
            value={valores.provincia}
            onChange={onChange}
            disabled={deshabilitado}
            required
          />
        </Form.Group>
      </Col>
      <Col md={4}>
        <Form.Group className="mb-3" controlId={`${prefijo}-cp`}>
          <Form.Label>Código postal</Form.Label>
          <Form.Control
            name="codigoPostal"
            value={valores.codigoPostal}
            onChange={onChange}
            disabled={deshabilitado}
            required
          />
        </Form.Group>
      </Col>
    </Row>
  );

  return (
    <Container className="py-4 py-md-5" style={{ maxWidth: 800 }}>
      <Helmet>
        <title>{`Finalizar compra - Paso ${paso} | La PokéCueva`}</title>
        <meta
          name="description"
          content="Completá tu pedido en La PokéCueva"
        />
      </Helmet>

      <h1 className="mb-5">Finalizar compra</h1>
      <ProgressBar now={progreso} className="mb-5" label={`Paso ${paso} de 4`} />

      {error && (
        <Alert variant="danger" role="alert" className="mb-3">
          {error}
          {error.includes('iniciar sesión') && (
            <div className="mt-2 d-flex flex-wrap gap-2">
              <Button as={Link} to="/login" size="sm">
                Iniciar sesión
              </Button>
              <Button as={Link} to="/registro" size="sm" variant="outline-primary">
                Registrarme
              </Button>
            </div>
          )}
        </Alert>
      )}

      {paso === 1 && (
        <Card className="border-0 shadow-sm">
          <Card.Body className="p-4 p-md-5">
            <h2 className="h4 mb-5">1. Resumen del pedido</h2>
            <ListGroup className="mb-4">
              {carrito.map((item) => (
                <ListGroup.Item
                  key={item.id}
                  className="d-flex justify-content-between align-items-center"
                >
                  <span>
                    {item.nombre} x {item.cantidad}
                  </span>
                  <strong>${item.precio * item.cantidad}</strong>
                </ListGroup.Item>
              ))}
            </ListGroup>
            <Alert variant="light" className="border mb-5">
              <strong>
                Total ({cantidadTotal} ítems): ${total}
              </strong>
            </Alert>
            <div className="d-flex justify-content-between">
              <Button as={Link} to="/carrito" variant="outline-secondary">
                <FaArrowLeft className="me-2" aria-hidden="true" />
                Volver al carrito
              </Button>
              <Button onClick={irADirecciones}>
                Continuar
                <FaArrowRight className="ms-2" aria-hidden="true" />
              </Button>
            </div>
          </Card.Body>
        </Card>
      )}

      {paso === 2 && (
        <Card className="border-0 shadow-sm">
          <Card.Body className="p-4 p-md-5">
            <h2 className="h4 mb-5">
              <FaMapMarkerAlt className="me-2" aria-hidden="true" />
              2. Direcciones
            </h2>

            <section className="mb-5">
              <h3 className="h5 mb-4">Facturación</h3>
              {renderCamposDireccion(
                facturacion,
                manejarFacturacion,
                'fact',
                false
              )}
            </section>

            <Form.Check
              className="mb-5"
              type="checkbox"
              id="copiar-direccion"
              label="Copiar dirección de facturación en la de entrega"
              checked={copiarFacturacion}
              onChange={manejarCopiar}
            />

            <section className="mb-5">
              <h3 className="h5 mb-4">Entrega</h3>
              {renderCamposDireccion(
                entrega,
                manejarEntrega,
                'entrega',
                copiarFacturacion
              )}
            </section>

            <div className="d-flex justify-content-between pt-2">
              <Button variant="outline-secondary" onClick={() => setPaso(1)}>
                <FaArrowLeft className="me-2" aria-hidden="true" />
                Atrás
              </Button>
              <Button onClick={irAPago}>
                Continuar al pago
                <FaArrowRight className="ms-2" aria-hidden="true" />
              </Button>
            </div>
          </Card.Body>
        </Card>
      )}

      {paso === 3 && (
        <Card className="border-0 shadow-sm">
          <Card.Body className="p-4 p-md-5">
            <h2 className="h4 mb-4">
              <FaCreditCard className="me-2" aria-hidden="true" />
              3. Pago por transferencia
            </h2>
            <p className="mb-4">
              Transferí el total de <strong>${total}</strong> a la cuenta de La
              PokéCueva. Cuando esté acreditado, cargá el número de operación
              para confirmar tu pedido.
            </p>

            <Alert variant="info" className="mb-5">
              <p className="mb-2">
                <strong>Titular:</strong> {TITULAR_PAGO}
              </p>
              <p className="mb-2 d-flex flex-wrap align-items-center gap-2">
                <span>
                  <strong>Alias:</strong> {ALIAS_PAGO}
                </span>
                <Button
                  size="sm"
                  variant="outline-primary"
                  onClick={() =>
                    copiarTexto(ALIAS_PAGO, 'Alias copiado al portapapeles')
                  }
                >
                  <FaCopy className="me-1" aria-hidden="true" />
                  Copiar alias
                </Button>
              </p>
              <p className="mb-0 d-flex flex-wrap align-items-center gap-2">
                <span>
                  <strong>CBU:</strong> {CBU_PAGO}
                </span>
                <Button
                  size="sm"
                  variant="outline-primary"
                  onClick={() =>
                    copiarTexto(CBU_PAGO, 'CBU copiado al portapapeles')
                  }
                >
                  <FaCopy className="me-1" aria-hidden="true" />
                  Copiar CBU
                </Button>
              </p>
            </Alert>

            <Form onSubmit={confirmarPago}>
              <Form.Group className="mb-3" controlId="comprobante">
                <Form.Label>Número de operación / referencia</Form.Label>
                <Form.Control
                  value={comprobante}
                  onChange={(e) => setComprobante(e.target.value)}
                  placeholder="Ej: 001234567"
                  required
                />
              </Form.Group>

              <div className="d-flex justify-content-between mt-4 pt-2">
                <Button
                  type="button"
                  variant="outline-secondary"
                  onClick={() => setPaso(2)}
                >
                  <FaArrowLeft className="me-2" aria-hidden="true" />
                  Atrás
                </Button>
                <Button type="submit">
                  <FaCheck className="me-2" aria-hidden="true" />
                  Confirmar compra
                </Button>
              </div>
            </Form>
          </Card.Body>
        </Card>
      )}

      {paso === 4 && (
        <Card className="border-0 shadow-sm text-center">
          <Card.Body className="p-4 p-md-5">
            <FaCheck size={48} className="text-success mb-3" aria-hidden="true" />
            <h2 className="h3">¡Compra confirmada!</h2>
            <p className="mb-1">
              Tu número de orden es <strong>{ordenId}</strong>
            </p>
            <p className="text-muted">
              Enviaremos el pedido a {entrega.calle}, {entrega.ciudad}.
            </p>
            <div className="d-flex flex-wrap justify-content-center gap-2 mt-4">
              <Button as={Link} to="/productos">
                Seguir comprando
              </Button>
              <Button
                variant="outline-secondary"
                onClick={() => navigate('/')}
              >
                Ir al inicio
              </Button>
            </div>
          </Card.Body>
        </Card>
      )}
    </Container>
  );
}

export default Checkout;
