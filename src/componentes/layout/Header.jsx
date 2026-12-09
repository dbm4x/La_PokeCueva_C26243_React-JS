import { NavLink, Link, useNavigate } from 'react-router-dom';
import { Navbar, Nav, NavDropdown, Container } from 'react-bootstrap';
import {
  FaHome,
  FaBoxOpen,
  FaUser,
  FaSignInAlt,
  FaTools,
  FaSignOutAlt,
} from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';
import { CartWidget } from '../CartWidget/CartWidget';
import styles from './Header.module.css';

function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const cerrarSesion = async () => {
    await logout();
    navigate('/');
  };

  return (
    <header className={styles.header}>
      <Navbar expand="lg" className={styles.navbar} variant="dark">
        <Container className={styles.navContainer}>
          <Navbar.Brand as={Link} to="/" className={styles.brand}>
            <img
              src="/images/logo-pokecueva.jpg"
              alt=""
              className={styles.logo}
            />
            <span className={styles.brandText}>
              <span className={styles.brandName}>La PokéCueva</span>
              <span className={styles.brandTag}>Cartas y productos TCG</span>
            </span>
          </Navbar.Brand>

          <Navbar.Toggle
            aria-controls="nav-principal"
            aria-label="Abrir menú de navegación"
          />

          <Navbar.Collapse id="nav-principal">
            <Nav
              className={`ms-lg-auto align-items-lg-center ${styles.navLinks}`}
              as="ul"
            >
              <Nav.Item as="li">
                <Nav.Link as={NavLink} to="/" end>
                  <FaHome className="me-1" aria-hidden="true" />
                  Inicio
                </Nav.Link>
              </Nav.Item>
              <Nav.Item as="li">
                <Nav.Link as={NavLink} to="/productos">
                  <FaBoxOpen className="me-1" aria-hidden="true" />
                  Productos
                </Nav.Link>
              </Nav.Item>
              <CartWidget />

              {user?.rol === 'admin' && (
                <Nav.Item as="li">
                  <Nav.Link as={NavLink} to="/alta">
                    <FaTools className="me-1" aria-hidden="true" />
                    Gestión
                  </Nav.Link>
                </Nav.Item>
              )}

              {user ? (
                <NavDropdown
                  title={
                    <span>
                      <FaUser className="me-1" aria-hidden="true" />
                      Cuenta
                    </span>
                  }
                  id="menu-cuenta"
                  align="end"
                  className={styles.cuentaDropdown}
                >
                  <NavDropdown.Header className={styles.cuentaEmail}>
                    {user.email}
                  </NavDropdown.Header>
                  <NavDropdown.Item as={Link} to="/perfil">
                    <FaUser className="me-2" aria-hidden="true" />
                    Mi perfil
                  </NavDropdown.Item>
                  <NavDropdown.Divider />
                  <NavDropdown.Item onClick={cerrarSesion}>
                    <FaSignOutAlt className="me-2" aria-hidden="true" />
                    Cerrar sesión
                  </NavDropdown.Item>
                </NavDropdown>
              ) : (
                <Nav.Item as="li">
                  <Nav.Link as={NavLink} to="/login" className={styles.loginLink}>
                    <FaSignInAlt className="me-1" aria-hidden="true" />
                    Iniciar sesión
                  </Nav.Link>
                </Nav.Item>
              )}
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>
    </header>
  );
}

export default Header;
