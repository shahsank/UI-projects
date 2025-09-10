// src/components/CartModal.js
import React from 'react';
import { useCart } from '../context/CartContext';
import './CartModal.css';

const CartModal = ({ onClose }) => {
  const { cartItems, removeFromCart, updateQuantity } = useCart();

  const total = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return (
    <div className="cart-modal">
      <div className="cart-header">
        <h2>Shopping Cart</h2>
        <button className="close-cart-btn" onClick={onClose}>
          ×
        </button>
      </div>

      <div className="cart-content">
        {cartItems.length === 0 ? (
          <div className="empty-cart">
            <p>Your cart is empty</p>
            <p>Add some products to get started!</p>
          </div>
        ) : (
          cartItems.map(item => (
            <div
              key={`${item.productId}-${JSON.stringify(item.variant)}`}
              className="cart-item"
            >
              <img src={item.productImage} alt={item.productName} />
              <div className="cart-item-info">
                <h3>{item.productName}</h3>
                <p>${item.price}</p>
                {Object.keys(item.variant).length > 0 && (
                  <div className="cart-item-variant">
                    {Object.entries(item.variant).map(([key, value]) => (
                      <span key={key}>
                        {key}: {value}
                      </span>
                    ))}
                  </div>
                )}
                <div className="quantity-controls">
                  <button
                    onClick={() =>
                      updateQuantity(
                        item.productId,
                        item.variant,
                        Math.max(1, item.quantity - 1)
                      )
                    }
                  >
                    -
                  </button>
                  <span>{item.quantity}</span>
                  <button
                    onClick={() =>
                      updateQuantity(
                        item.productId,
                        item.variant,
                        item.quantity + 1
                      )
                    }
                  >
                    +
                  </button>
                </div>
                <button
                  className="remove-btn"
                  onClick={() => removeFromCart(item.productId, item.variant)}
                >
                  Remove
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {cartItems.length > 0 && (
        <div className="cart-footer">
          <div className="cart-total">
            <span>Total:</span>
            <span>${total.toFixed(2)}</span>
          </div>
          <button className="checkout-btn">Proceed to Checkout</button>
        </div>
      )}
    </div>
  );
};

export default CartModal;
