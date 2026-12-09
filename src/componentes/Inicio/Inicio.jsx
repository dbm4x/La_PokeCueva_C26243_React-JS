import { Container, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FaArrowRight } from 'react-icons/fa';
import { ItemListContainer } from '../ItemListContainer/ItemListContainer';
import styles from './Inicio.module.css';

function Inicio() {
  return (
    <div>
      <Helmet>
        <title>Inicio | La PokéCueva</title>
        <meta
          name="description"
          content="Cartas Pokémon y productos TCG seleccionados para coleccionistas en La PokéCueva"
        />
      </Helmet>

      <section className={styles.banner}>
        <Container className={styles.bannerInner}>
          <div className={styles.bannerCopy}>
            <p className={styles.eyebrow}>TCG Pokémon</p>
            <h1 className={styles.title}>Tu próxima carta te espera</h1>
            <p className={styles.lead}>
              Sellados, singles y novedades para armar o completar tu colección.
            </p>
            <Button as={Link} to="/productos" className={styles.cta}>
              Ver catálogo
              <FaArrowRight className="ms-2" aria-hidden="true" />
            </Button>
          </div>
        </Container>
      </section>

      <ItemListContainer Mensaje="Cartas destacadas" />
    </div>
  );
}

export default Inicio;
