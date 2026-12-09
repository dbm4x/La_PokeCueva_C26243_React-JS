import { Outlet } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';

function Layout() {
  return (
    <div>
      <a href="#contenido-principal" className="visually-hidden-focusable">
        Saltar al contenido principal
      </a>
      <Header />
      <main id="contenido-principal">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export default Layout;
