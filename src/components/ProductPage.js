import React from 'react';

const ProductPage = ({
  products,
  pagination,
  setCurrentPage,
  setProductId,
  addToCart,
}) => {
  return (
    <>
      <div className="product-container">
        {products.map(product => {
          return (
            <div
              key={product.id}
              className="product-detail"
              onClick={() => setProductId(product.id)}
            >
              <img
                src={product.image}
                alt={product.title}
                width={474}
                height={527}
              />
              <h2>{product.title}</h2>
              <p>{product.description}</p>
              <p>{product.price}</p>
              {Object.keys(product.variants).length === 0 && (
                <button onClick={() => addToCart(product)}>Add to Cart</button>
              )}
            </div>
          );
        })}
      </div>
      <div className="pagination-container">
        <button
          className=""
          disabled={pagination.currentPage === 1}
          onClick={() => setCurrentPage(pagination.currentPage - 1)}
        >
          Previous
        </button>
        <div className="pagination-items">
          {Array.from({ length: pagination.totalPages }, (_, i) => {
            return (
              <div
                className={`pagination-item ${pagination.currentPage === i + 1 ? 'active-page' : ''}`}
                key={i}
                onClick={() => setCurrentPage(i + 1)}
              >
                {i + 1}
              </div>
            );
          })}
        </div>
        <button
          className=""
          disabled={pagination.currentPage === pagination.totalPages}
          onClick={() => setCurrentPage(pagination.currentPage + 1)}
        >
          Next
        </button>
      </div>
    </>
  );
};

export default ProductPage;
