import { createContext, useContext, useState } from 'react';

export const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart debe ser usado dentro de un CartProvider');
  }
  return context;
};

export function CartProvider({ children }) {
  const [carrito, setCarrito] = useState([]);

  const addToCart = (producto, cantidad = 1) => {
    setCarrito((previo) => {
      const existente = previo.find((item) => item.id === producto.id);
      if (existente) {
        return previo.map((item) =>
          item.id === producto.id
            ? { ...item, cantidad: item.cantidad + cantidad }
            : item
        );
      }
      return [...previo, { ...producto, cantidad }];
    });
  };

  const removeItem = (productId) => {
    setCarrito((previo) => previo.filter((item) => item.id !== productId));
  };

  const clearCart = () => setCarrito([]);

  const getCantidadActual = (productId) => {
    const item = carrito.find((producto) => producto.id === productId);
    return item ? item.cantidad : 0;
  };

  const cantidadTotal = carrito.reduce((acc, item) => acc + item.cantidad, 0);

  const getCartTotal = () =>
    carrito.reduce((acc, item) => acc + item.precio * item.cantidad, 0);

  return (
    <CartContext.Provider
      value={{
        carrito,
        addToCart,
        removeItem,
        clearCart,
        getCantidadActual,
        getCartTotal,
        cantidadTotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
