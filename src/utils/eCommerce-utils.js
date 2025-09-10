import products from './eCommerce-products';

export const fetchProducts = async setProductsLoadingStatus => {
  setProductsLoadingStatus(prev => ({ ...prev, isLoading: true }));
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      return resolve(products);
    }, 1000);
  });
};

export const fetchProductDetails = async id => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      return resolve(products.find(product => product.id === id));
    }, 1000);
  });
};
