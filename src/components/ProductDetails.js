// src/components/ProductDetails.js
import React, { useState, useEffect } from 'react';
import useApi from '../hooks/useApi';
import { fetchProductDetails } from '../utils/eCommerce-utils';
import { useCart } from '../context/CartContext';
import './ProductDetails.css';

const ProductDetails = ({
  productId,
  setProductId,
  addToCart: enhancedAddToCart,
}) => {
  const { addToCart: contextAddToCart } = useCart();
  const { loading, error, data: product, execute } = useApi();
  const [selectedVariant, setSelectedVariant] = useState({});
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (productId) {
      execute(fetchProductDetails, productId);
    }
  }, [productId, execute]);

  const handleAddToCart = () => {
    if (product) {
      // Check if product has variants and all are selected
      const hasVariants =
        product.variants && Object.keys(product.variants).length > 0;
      const allVariantsSelected = hasVariants
        ? Object.keys(selectedVariant).length ===
          Object.keys(product.variants).length
        : true;

      if (!hasVariants || allVariantsSelected) {
        // Use the enhanced addToCart function from parent if available
        if (enhancedAddToCart) {
          enhancedAddToCart(product, selectedVariant, quantity);
        } else {
          // Fallback to context addToCart
          contextAddToCart(product, selectedVariant, quantity);
        }
        setProductId(null); // Close modal after adding to cart
      }
    }
  };

  // Add keyboard support for closing modal
  useEffect(() => {
    const handleEscape = e => {
      if (e.key === 'Escape') setProductId(null);
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, []);

  if (loading) {
    return (
      <div className="product-details-modal">
        <div className="modal-content">
          <div className="loading">Loading product details...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="product-details-modal">
        <div className="modal-content">
          <div className="error">Error: {error}</div>
          <button onClick={() => execute(fetchProductDetails, productId)}>
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!product) {
    return null;
  }

  return (
    <div className="product-details-modal">
      <div className="modal-content">
        <button className="close-btn" onClick={() => setProductId(null)}>
          ×
        </button>
        <div className="product-details">
          <div className="">
            <img
              className="product-images"
              src={product.image}
              alt={product.title}
            />
          </div>

          <div className="product-info">
            <h2>{product.title}</h2>
            <p className="price">${product.price}</p>
            <p className="description">{product.description}</p>

            {/* Variant Selection */}
            {product.variants && Object.keys(product.variants).length > 0 && (
              <div className="variants">
                {Object.entries(product.variants).map(([type, options]) => (
                  <div key={type} className="variant-group">
                    <h4>{type.charAt(0).toUpperCase() + type.slice(1)}</h4>
                    <div className="variant-options">
                      {options.map(option => (
                        <button
                          key={option}
                          className={`variant-btn ${selectedVariant[type] === option ? 'selected' : ''}`}
                          onClick={() =>
                            setSelectedVariant(prev => ({
                              ...prev,
                              [type]: option,
                            }))
                          }
                        >
                          {option}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Quantity */}
            <div className="quantity-selector">
              <label>Quantity:</label>
              <button
                onClick={() => setQuantity(prev => Math.max(1, prev - 1))}
              >
                -
              </button>
              <span>{quantity}</span>
              <button onClick={() => setQuantity(prev => prev + 1)}>+</button>
            </div>

            {/* Add to Cart */}
            <button
              className="add-to-cart-btn"
              onClick={handleAddToCart}
              disabled={
                Object.keys(product.variants).length &&
                Object.keys(selectedVariant).length !==
                  Object.keys(product.variants).length
              }
            >
              Add to Cart
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
