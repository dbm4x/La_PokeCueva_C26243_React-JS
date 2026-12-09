import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Container, Form, Button, Alert, Card } from 'react-bootstrap';
import { Helmet } from 'react-helmet-async';
import { FaSignInAlt } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import PasswordInput from '../PasswordInput/PasswordInput';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError(null);
    setEnviando(true);

    try {
      await login(email, password);
      toast.success('¡Inicio de sesión exitoso!');
      navigate('/');
    } catch {
      setError('Credenciales inválidas. Revisá el correo y la contraseña.');
      toast.error('No se pudo iniciar sesión');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Container className="py-5" style={{ maxWidth: 480 }}>
      <Helmet>
        <title>Iniciar sesión | La PokéCueva</title>
        <meta
          name="description"
          content="Ingresá a tu cuenta de La PokéCueva para comprar y ver tus pedidos"
        />
      </Helmet>

      <Card className="shadow-sm border-0">
        <Card.Body className="p-4 p-md-5">
          <div className="text-center mb-5">
            <h2 className="mb-3">
              <FaSignInAlt className="me-2" aria-hidden="true" />
              Iniciar sesión
            </h2>
            <p className="text-muted mb-0">
              Ingresá con tu correo para continuar.
            </p>
          </div>

          <Form onSubmit={handleLogin}>
            <Form.Group className="mb-4" controlId="loginEmail">
              <Form.Label>Correo electrónico</Form.Label>
              <Form.Control
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </Form.Group>

            <PasswordInput
              id="loginPassword"
              label="Contraseña"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />

            {error && <Alert variant="danger">{error}</Alert>}

            <Button type="submit" className="w-100 mt-2" disabled={enviando}>
              {enviando ? 'Ingresando...' : 'Ingresar'}
            </Button>
          </Form>

          <p className="mt-5 mb-0 text-center">
            ¿No tenés una cuenta? <Link to="/registro">Registrate aquí</Link>
          </p>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default Login;
