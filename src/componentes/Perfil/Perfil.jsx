import { useNavigate } from 'react-router-dom';
import { Container, Card, Button } from 'react-bootstrap';
import { Helmet } from 'react-helmet-async';
import { FaUser, FaSignOutAlt } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';

const Perfil = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.info('Sesión cerrada');
    navigate('/');
  };

  return (
    <Container className="py-5" style={{ maxWidth: 560 }}>
      <Helmet>
        <title>Mi perfil | La PokéCueva</title>
        <meta
          name="description"
          content="Tu cuenta en La PokéCueva"
        />
      </Helmet>

      <Card className="shadow-sm border-0">
        <Card.Body className="p-4 text-center">
          <FaUser size={42} className="mb-3 text-primary" />
          <h2>¡Hola de nuevo!</h2>
          {user?.displayName && (
            <p className="mb-1 fw-semibold">{user.displayName}</p>
          )}
          <p className="mb-1">{user?.email}</p>
          {user?.rol === 'admin' ? (
            <p className="text-muted">Guardián de la PokéCueva</p>
          ) : (
            <p className="text-muted">¡Nuevo entrenador en la aventura!</p>
          )}
          <Button variant="outline-danger" onClick={handleLogout}>
            <FaSignOutAlt className="me-2" />
            Cerrar sesión
          </Button>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default Perfil;
