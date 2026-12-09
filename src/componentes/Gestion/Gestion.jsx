import { useEffect, useState } from 'react';
import {
  Container,
  Table,
  Spinner,
  Alert,
  Modal,
  Button,
  Card,
  Row,
  Col,
} from 'react-bootstrap';
import { Helmet } from 'react-helmet-async';
import {
  FaEdit,
  FaTrash,
  FaBoxOpen,
  FaClipboardList,
  FaArrowLeft,
} from 'react-icons/fa';
import { toast } from 'react-toastify';
import styled from 'styled-components';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  updateDoc,
} from 'firebase/firestore';
import {
  db,
  PRODUCTOS_COLLECTION,
  PEDIDOS_COLLECTION,
} from '../../firebase/config';
import { FormularioProducto } from './FormularioProducto';

const CardAcceso = styled(Card)`
  border: none;
  box-shadow: 0 4px 18px rgba(11, 29, 54, 0.08);
  height: 100%;
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease;

  &:hover,
  &:focus-within {
    transform: translateY(-4px);
    box-shadow: 0 10px 28px rgba(11, 29, 54, 0.14);
  }

  .card-body {
    padding: 2rem 1.75rem;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.75rem;
  }

  .icono {
    width: 3.25rem;
    height: 3.25rem;
    border-radius: 0.85rem;
    display: grid;
    place-items: center;
    font-size: 1.35rem;
    color: #fff;
  }

  .icono-productos {
    background: #1f4b7a;
  }

  .icono-pedidos {
    background: #ee1515;
  }
`;

const BotonAccion = styled.button`
  background-color: transparent;
  border: 1px solid #ccc;
  border-radius: 5px;
  padding: 5px 10px;
  cursor: pointer;
  margin-left: 8px;
  transition: all 0.2s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
  }
`;

const BotonEditar = styled(BotonAccion)`
  border-color: #ffc107;
  color: #ffc107;

  &:hover {
    background-color: #ffc107;
    color: white;
  }
`;

const BotonEliminar = styled(BotonAccion)`
  border-color: #dc3545;
  color: #dc3545;

  &:hover {
    background-color: #dc3545;
    color: white;
  }
`;

const estadoInicial = {
  nombre: '',
  precio: '',
  stock: '',
  descripcion: '',
  imagen: '',
  categoria: 'TCG',
};

const Gestion = () => {
  const [vista, setVista] = useState('inicio');
  const [productos, setProductos] = useState([]);
  const [pedidos, setPedidos] = useState([]);
  const [datosForm, setDatosForm] = useState(estadoInicial);
  const [productoAEditar, setProductoAEditar] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [cargandoPedidos, setCargandoPedidos] = useState(false);
  const [error, setError] = useState(null);
  const [errorPedidos, setErrorPedidos] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [productoAEliminar, setProductoAEliminar] = useState(null);

  const cargarProductos = async () => {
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
      setError('No se pudieron cargar los productos. Intentá de nuevo.');
    } finally {
      setCargando(false);
    }
  };

  const cargarPedidos = async () => {
    setCargandoPedidos(true);
    setErrorPedidos(null);
    try {
      const respuesta = await getDocs(collection(db, PEDIDOS_COLLECTION));
      const lista = respuesta.docs.map((documento) => ({
        id: documento.id,
        ...documento.data(),
      }));
      lista.sort((a, b) => (b.fecha || '').localeCompare(a.fecha || ''));
      setPedidos(lista);
    } catch {
      setErrorPedidos('No se pudieron cargar los pedidos.');
    } finally {
      setCargandoPedidos(false);
    }
  };

  useEffect(() => {
    if (vista === 'productos') {
      cargarProductos();
    }
    if (vista === 'pedidos') {
      cargarPedidos();
    }
  }, [vista]);

  useEffect(() => {
    if (productoAEditar) {
      setDatosForm({
        nombre: productoAEditar.nombre || '',
        precio: productoAEditar.precio || '',
        stock: productoAEditar.stock || '',
        descripcion: productoAEditar.descripcion || '',
        imagen: productoAEditar.imagen || '',
        categoria: productoAEditar.categoria || 'TCG',
      });

      const timer = setTimeout(() => {
        const formulario = document.getElementById('formulario-producto');
        if (!formulario) return;
        window.scrollTo({
          top: formulario.offsetTop - 20,
          behavior: 'smooth',
        });
        const primerCampo = formulario.querySelector('input[name="nombre"]');
        if (primerCampo) primerCampo.focus();
      }, 100);

      return () => clearTimeout(timer);
    }

    setDatosForm(estadoInicial);
  }, [productoAEditar]);

  const manejarCambio = (e) => {
    const { name, value } = e.target;
    setDatosForm((prev) => ({
      ...prev,
      [name]: name === 'precio' || name === 'stock' ? Number(value) : value,
    }));
  };

  const cancelarEdicion = () => {
    setProductoAEditar(null);
    setDatosForm(estadoInicial);
  };

  const volverAlPanel = () => {
    setVista('inicio');
    setProductoAEditar(null);
    setDatosForm(estadoInicial);
    setProductoAEliminar(null);
  };

  const manejarEnvio = async (e) => {
    e.preventDefault();

    if (datosForm.nombre.trim() === '' || Number(datosForm.precio) <= 0) {
      toast.error(
        'Completá todos los campos y asegurate de que el precio sea mayor a cero.'
      );
      return;
    }

    const productoFinal = {
      ...datosForm,
      precio: Number(datosForm.precio),
      stock: Number(datosForm.stock),
    };

    setEnviando(true);
    try {
      if (productoAEditar) {
        const docRef = doc(db, PRODUCTOS_COLLECTION, productoAEditar.id);
        await updateDoc(docRef, productoFinal);
        toast.success('Producto actualizado con éxito');
      } else {
        await addDoc(collection(db, PRODUCTOS_COLLECTION), productoFinal);
        toast.success('Producto guardado con éxito');
      }
      setProductoAEditar(null);
      setDatosForm(estadoInicial);
      await cargarProductos();
    } catch {
      toast.error('Hubo un error al guardar el producto');
    } finally {
      setEnviando(false);
    }
  };

  const confirmarEliminar = async () => {
    if (!productoAEliminar) return;
    try {
      await deleteDoc(doc(db, PRODUCTOS_COLLECTION, productoAEliminar.id));
      toast.success('Producto eliminado');
      setProductoAEliminar(null);
      await cargarProductos();
    } catch {
      toast.error('No se pudo eliminar el producto');
    }
  };

  const formatearFecha = (fechaIso) => {
    if (!fechaIso) return '-';
    return new Date(fechaIso).toLocaleString('es-AR');
  };

  return (
    <Container className="py-4 py-md-5">
      <Helmet>
        <title>Panel de administración | La PokéCueva</title>
        <meta
          name="description"
          content="Panel de administración de productos y pedidos de La PokéCueva"
        />
      </Helmet>

      <h1 className="mb-2">Panel de administración</h1>
      <p className="text-muted mb-5">
        Accedé a pedidos o al catálogo para mantener la tienda al día.
      </p>

      {vista === 'inicio' && (
        <Row className="g-4 g-lg-5">
          <Col xs={12} md={6}>
            <CardAcceso
              role="button"
              tabIndex={0}
              aria-label="Ir a pedidos"
              onClick={() => setVista('pedidos')}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setVista('pedidos');
                }
              }}
            >
              <Card.Body>
                <span className="icono icono-pedidos" aria-hidden="true">
                  <FaClipboardList />
                </span>
                <h2 className="h4 mb-0">Pedidos</h2>
                <p className="mb-0 text-muted">
                  Consultá órdenes, totales y detalle de cada compra.
                </p>
              </Card.Body>
            </CardAcceso>
          </Col>

          <Col xs={12} md={6}>
            <CardAcceso
              role="button"
              tabIndex={0}
              aria-label="Ir a gestión de productos"
              onClick={() => setVista('productos')}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setVista('productos');
                }
              }}
            >
              <Card.Body>
                <span className="icono icono-productos" aria-hidden="true">
                  <FaBoxOpen />
                </span>
                <h2 className="h4 mb-0">Gestión de productos</h2>
                <p className="mb-0 text-muted">
                  Cargá, editá o eliminá cartas del catálogo.
                </p>
              </Card.Body>
            </CardAcceso>
          </Col>
        </Row>
      )}

      {vista === 'productos' && (
        <Card className="border-0 shadow-sm">
          <Card.Body className="p-4 p-md-5">
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-5 pb-2">
              <h2 className="h3 mb-0">Gestión de productos</h2>
              <Button
                variant="outline-secondary"
                type="button"
                onClick={volverAlPanel}
              >
                <FaArrowLeft className="me-2" aria-hidden="true" />
                Volver al panel
              </Button>
            </div>

            <FormularioProducto
              datosForm={datosForm}
              manejarCambio={manejarCambio}
              manejarEnvio={manejarEnvio}
              modoEdicion={!!productoAEditar}
              cancelarEdicion={cancelarEdicion}
              enviando={enviando}
            />

            <hr className="my-5" />

            <h3 className="h5 mb-4 mt-2">Listado de productos</h3>

            {cargando && (
              <div className="text-center py-4">
                <Spinner animation="border" role="status">
                  <span className="visually-hidden">Cargando productos...</span>
                </Spinner>
                <p className="mt-3">Cargando productos...</p>
              </div>
            )}

            {error && <Alert variant="danger">{error}</Alert>}

            {!cargando && !error && productos.length === 0 && (
              <Alert variant="info" className="mb-0">
                Todavía no hay productos en el catálogo.
              </Alert>
            )}

            {!cargando && !error && productos.length > 0 && (
              <Table responsive bordered hover className="mb-0 bg-white">
                <caption className="visually-hidden">
                  Lista de productos para editar o eliminar
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Imagen</th>
                    <th scope="col">Nombre</th>
                    <th scope="col">Precio</th>
                    <th scope="col">Stock</th>
                    <th scope="col">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {productos.map((prod) => (
                    <tr key={prod.id}>
                      <td>
                        <img
                          src={prod.imagen}
                          alt={prod.nombre}
                          width={56}
                          height={56}
                          style={{ objectFit: 'contain' }}
                        />
                      </td>
                      <td>{prod.nombre}</td>
                      <td>${prod.precio}</td>
                      <td>{prod.stock}</td>
                      <td>
                        <BotonEditar
                          type="button"
                          aria-label={`Editar ${prod.nombre}`}
                          onClick={() => setProductoAEditar(prod)}
                        >
                          <FaEdit className="me-1" aria-hidden="true" />
                          Editar
                        </BotonEditar>
                        <BotonEliminar
                          type="button"
                          aria-label={`Eliminar ${prod.nombre}`}
                          onClick={() => setProductoAEliminar(prod)}
                        >
                          <FaTrash className="me-1" aria-hidden="true" />
                          Eliminar
                        </BotonEliminar>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            )}
          </Card.Body>
        </Card>
      )}

      {vista === 'pedidos' && (
        <Card className="border-0 shadow-sm">
          <Card.Body className="p-4 p-md-5">
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-5 pb-2">
              <h2 className="h3 mb-0">Pedidos</h2>
              <Button
                variant="outline-secondary"
                type="button"
                onClick={volverAlPanel}
              >
                <FaArrowLeft className="me-2" aria-hidden="true" />
                Volver al panel
              </Button>
            </div>

            {cargandoPedidos && (
              <div className="text-center py-4">
                <Spinner animation="border" role="status">
                  <span className="visually-hidden">Cargando pedidos...</span>
                </Spinner>
                <p className="mt-3">Cargando pedidos...</p>
              </div>
            )}

            {errorPedidos && <Alert variant="danger">{errorPedidos}</Alert>}

            {!cargandoPedidos && !errorPedidos && pedidos.length === 0 && (
              <Alert variant="info" className="mb-0">
                Todavía no hay pedidos registrados.
              </Alert>
            )}

            {!cargandoPedidos && !errorPedidos && pedidos.length > 0 && (
              <Table responsive bordered hover className="mb-0 bg-white">
                <caption className="visually-hidden">
                  Lista de pedidos realizados
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Código</th>
                    <th scope="col">Cliente</th>
                    <th scope="col">Total</th>
                    <th scope="col">Fecha</th>
                    <th scope="col">Detalle</th>
                  </tr>
                </thead>
                <tbody>
                  {pedidos.map((pedido) => (
                    <tr key={pedido.id}>
                      <td>{pedido.codigo}</td>
                      <td>{pedido.email}</td>
                      <td>${pedido.total}</td>
                      <td>{formatearFecha(pedido.fecha)}</td>
                      <td>
                        {(pedido.items || [])
                          .map((item) => `${item.nombre} x${item.cantidad}`)
                          .join(', ')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            )}
          </Card.Body>
        </Card>
      )}

      <Modal
        show={!!productoAEliminar}
        onHide={() => setProductoAEliminar(null)}
        centered
        aria-labelledby="modal-eliminar-titulo"
      >
        <Modal.Header closeButton>
          <Modal.Title id="modal-eliminar-titulo">
            Confirmar eliminación
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          ¿Seguro que querés eliminar{' '}
          <strong>{productoAEliminar?.nombre}</strong>? Esta acción no se puede
          deshacer.
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setProductoAEliminar(null)}>
            Cancelar
          </Button>
          <Button variant="danger" onClick={confirmarEliminar}>
            Eliminar
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default Gestion;
