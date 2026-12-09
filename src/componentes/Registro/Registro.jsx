import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Container, Form, Button, Alert, Card, ListGroup } from 'react-bootstrap';
import { Helmet } from 'react-helmet-async';
import { FaUserPlus, FaCheck, FaTimes } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import PasswordInput from '../PasswordInput/PasswordInput';

function validarEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function requisitosPassword(password) {
  return {
    largo: password.length >= 8,
    letra: /[A-Za-zÁÉÍÓÚáéíóúÑñ]/.test(password),
    numero: /[0-9]/.test(password),
    simbolo: /[^A-Za-zÁÉÍÓÚáéíóúÑñ0-9\s]/.test(password),
  };
}

function ItemRequisito({ ok, texto }) {
  return (
    <ListGroup.Item className="d-flex align-items-center gap-2 border-0 px-0 py-1">
      {ok ? (
        <FaCheck className="text-success" aria-hidden="true" />
      ) : (
        <FaTimes className="text-danger" aria-hidden="true" />
      )}
      <span className={ok ? 'text-success' : 'text-muted'}>{texto}</span>
    </ListGroup.Item>
  );
}

const Registro = () => {
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const { signup } = useAuth();
  const navigate = useNavigate();

  const req = requisitosPassword(password);
  const passwordValida = req.largo && req.letra && req.numero && req.simbolo;
  const passwordsIguales = password !== '' && password === confirmar;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (nombre.trim().length < 2) {
      setError('Ingresá tu nombre completo (mínimo 2 caracteres).');
      return;
    }

    if (!validarEmail(email)) {
      setError('Ingresá un correo electrónico válido.');
      return;
    }

    if (!passwordValida) {
      setError('La contraseña todavía no cumple todos los requisitos de seguridad.');
      return;
    }

    if (!passwordsIguales) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    setEnviando(true);

    try {
      await signup(email.trim(), password, nombre.trim());
      toast.success('Cuenta creada con éxito');
      navigate('/');
    } catch (err) {
      if (err.code === 'auth/email-already-in-use') {
        setError(
          'Este correo ya está registrado. Probá iniciar sesión o usá otro email.'
        );
        toast.error('El email ya existe');
      } else if (err.code === 'auth/weak-password') {
        setError('La contraseña es demasiado débil. Probá con una más segura.');
        toast.error('Contraseña débil');
      } else if (err.code === 'auth/invalid-email') {
        setError('El correo electrónico no es válido.');
      } else {
        setError(
          'No se pudo crear la cuenta. Revisá los datos e intentá de nuevo.'
        );
        toast.error('Error en el registro');
      }
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Container className="py-5" style={{ maxWidth: 520 }}>
      <Helmet>
        <title>Registro | La PokéCueva</title>
        <meta name="description" content="Creá tu cuenta en La PokéCueva" />
      </Helmet>

      <Card className="shadow-sm border-0">
        <Card.Body className="p-4 p-md-5">
          <div className="text-center mb-5">
            <h1 className="h2 mb-3">
              <FaUserPlus className="me-2" aria-hidden="true" />
              Crear cuenta
            </h1>
            <p className="text-muted mb-0">
              Completá tus datos para comprar y seguir tus pedidos.
            </p>
          </div>

          <Form onSubmit={handleSubmit} noValidate>
            <Form.Group className="mb-4" controlId="registroNombre">
              <Form.Label>Nombre completo</Form.Label>
              <Form.Control
                type="text"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Ej: Ana Pérez"
                required
                isInvalid={nombre !== '' && nombre.trim().length < 2}
              />
              <Form.Control.Feedback type="invalid">
                El nombre debe tener al menos 2 caracteres.
              </Form.Control.Feedback>
            </Form.Group>

            <Form.Group className="mb-4" controlId="registroEmail">
              <Form.Label>Correo electrónico</Form.Label>
              <Form.Control
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tu@email.com"
                required
                isInvalid={email !== '' && !validarEmail(email)}
              />
              <Form.Control.Feedback type="invalid">
                Ingresá un email válido.
              </Form.Control.Feedback>
            </Form.Group>

            <PasswordInput
              id="registroPassword"
              label="Contraseña"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="new-password"
              isValid={password !== '' && passwordValida}
              isInvalid={password !== '' && !passwordValida}
            />

            <ListGroup variant="flush" className="mb-3" aria-live="polite">
              <ItemRequisito ok={req.largo} texto="Al menos 8 caracteres" />
              <ItemRequisito ok={req.letra} texto="Al menos una letra" />
              <ItemRequisito ok={req.numero} texto="Al menos un número" />
              <ItemRequisito
                ok={req.simbolo}
                texto="Al menos un símbolo (ej: ! @ # $ %)"
              />
            </ListGroup>

            <PasswordInput
              id="registroConfirmar"
              label="Confirmar contraseña"
              value={confirmar}
              onChange={(e) => setConfirmar(e.target.value)}
              required
              autoComplete="new-password"
              isValid={confirmar !== '' && passwordsIguales}
              isInvalid={confirmar !== '' && !passwordsIguales}
            >
              <Form.Control.Feedback type="invalid">
                Las contraseñas no coinciden.
              </Form.Control.Feedback>
            </PasswordInput>

            {error && (
              <Alert variant="danger" role="alert">
                {error}
                {error.includes('ya está registrado') && (
                  <div className="mt-2">
                    <Link to="/login">Ir a iniciar sesión</Link>
                  </div>
                )}
              </Alert>
            )}

            <Button
              type="submit"
              className="w-100 mt-2"
              disabled={enviando || !passwordValida || !passwordsIguales}
            >
              {enviando ? 'Registrando...' : 'Crear mi cuenta'}
            </Button>
          </Form>

          <p className="mt-5 mb-0 text-center">
            ¿Ya tenés cuenta? <Link to="/login">Iniciá sesión</Link>
          </p>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default Registro;
