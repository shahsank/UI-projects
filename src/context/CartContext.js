import React, { createContext, useContext, useState } from 'react';

const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }

  return context;
};

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);

  const addToCart = (product, variant, quantity = 1) => {
    setCartItems(prev => {
      const itemExists = prev.find(item => {
        // console.log(item.productId, product.id, item.variant, variant);
        return (
          item.productId === product.id &&
          JSON.stringify(item.variant) === JSON.stringify(variant)
        );
      });
      console.log(itemExists, quantity, 'yo');
      if (itemExists) {
        return prev.map(item => {
          if (
            item.productId === product.id &&
            JSON.stringify(item.variant) === JSON.stringify(variant)
          )
            return { ...item, quantity: item.quantity + quantity };
          return item;
        });
      } else {
        return [
          ...prev,
          {
            productId: product.id,
            productName: product.title,
            productImage: product.images[0],
            price: product.price,
            quantity,
            variant,
          },
        ];
      }
    });
  };

  const removeFromCart = (productId, variant) => {
    setCartItems(prev =>
      prev.filter(
        item =>
          !(
            item.productId === productId &&
            JSON.stringify(item.variant) === JSON.stringify(variant)
          )
      )
    );
  };

  const updateQuantity = (productId, variant, newQuantity) => {
    setCartItems(prev => {
      return prev.map(item => {
        if (item.productId === productId && item.variant === variant)
          return { ...item, quantity: newQuantity };
        return item;
      });
    });
  };

  const value = {
    cartItems,
    addToCart,
    removeFromCart,
    updateQuantity,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};
