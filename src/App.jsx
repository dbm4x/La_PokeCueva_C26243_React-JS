import { Routes, Route } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import Layout from './componentes/layout/Layout';
import Inicio from './componentes/Inicio/Inicio';
import { ItemListContainer } from './componentes/ItemListContainer/ItemListContainer';
import ProductoDetalle from './componentes/ProductoDetalle/ProductoDetalle';
import Carrito from './componentes/Carrito/Carrito';
import Checkout from './componentes/Checkout/Checkout';
import Login from './componentes/Login/Login';
import Registro from './componentes/Registro/Registro';
import Perfil from './componentes/Perfil/Perfil';
import Gestion from './componentes/Gestion/Gestion';
import ProtectedRoute from './componentes/ProtectedRoute/ProtectedRoute';

function App() {
  return (
    <>
      <Helmet>
        <title>La PokéCueva</title>
        <meta
          name="description"
          content="Tienda de cartas coleccionables Pokémon y productos TCG"
        />
      </Helmet>

      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Inicio />} />
          <Route
            path="/productos"
            element={<ItemListContainer Mensaje="Catálogo de cartas" />}
          />
          <Route path="/producto/:id" element={<ProductoDetalle />} />
          <Route path="/carrito" element={<Carrito />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/login" element={<Login />} />
          <Route path="/registro" element={<Registro />} />
          <Route
            path="/perfil"
            element={
              <ProtectedRoute>
                <Perfil />
              </ProtectedRoute>
            }
          />
          <Route
            path="/alta"
            element={
              <ProtectedRoute rolesPermitidos={['admin']}>
                <Gestion />
              </ProtectedRoute>
            }
          />
        </Route>
      </Routes>
    </>
  );
}

export default App;
