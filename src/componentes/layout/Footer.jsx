import { Container } from 'react-bootstrap';
import styles from './Footer.module.css';

function Footer() {
  return (
    <footer className={styles.footer}>
      <Container>
        <div className={styles.empresa}>
          <img
            src="/images/logo-pokecueva.jpg"
            alt=""
            className={styles.logoFooter}
          />
          <h2>La PokéCueva</h2>
          <p>Tienda de cartas coleccionables Pokémon y productos TCG</p>
        </div>

        <div className={styles.equipo}>
          <h3 className={styles.equipoTitulo}>Nuestro equipo</h3>
          <div className={styles.tarjeta}>
            <div className={styles.avatar}>L</div>
            <h4>Lanfranco Darel Caballero</h4>
            <p>Staff</p>
          </div>
        </div>

        <p className={styles.copy}>© 2026 La PokéCueva</p>
      </Container>
    </footer>
  );
}

export default Footer;
